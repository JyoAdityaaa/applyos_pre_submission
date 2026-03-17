import os
import json
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from typing import List

load_dotenv()

router = APIRouter()

TINYFISH_API_KEY = os.getenv("TINYFISH_API_KEY", "")
TINYFISH_URL = "https://agent.tinyfish.ai/v1/automation/run-sse"

class AgentRunRequest(BaseModel):
    searchQuery: str
    jobType: str = "Engineering"

class JobListing(BaseModel):
    title: str
    company: str
    location: str
    salary: str = ""
    url: str = ""
    description: str = ""
    tags: List[str] = []

class AgentRunResponse(BaseModel):
    streamingUrl: str
    runId: str
    jobs: List[JobListing] = []
    status: str = "running"

@router.post("/run-agent", response_model=AgentRunResponse)
async def run_agent(request: AgentRunRequest):
    if not TINYFISH_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="TINYFISH_API_KEY not set in .env file"
        )

    goal = f"""
    Step 1: You are on news.ycombinator.com/jobs
    Step 2: This page shows a list of job postings from YC-backed companies.
    Step 3: Look for job postings related to: {request.searchQuery}. If no exact match is found, select a few interesting engineering/tech roles.
    Step 4: IMPORTANT: Do NOT just extract data from the homepage. You MUST click on the title/link of at least 2-3 relevant job postings to view their full details. 
    Step 5: When you click into a job posting, take a few seconds to slowly scroll through its description so the user can see it on the live feed.
    Step 6: After viewing the details, extract the following information for the roles you viewed:
            - title: the job role title
            - company: the company name
            - location: location or Remote
            - salary: salary or compensation if mentioned
            - url: the full URL link of the job posting
            - description: a short summary of the role based on what you read
            - tags: list of relevant skills
    Step 7: Return ALL extracted jobs as a valid JSON array.
            Use exactly these field names:
            title, company, location, salary, url, 
            description, tags
    
    IMPORTANT:
    Return ONLY the raw JSON array.
    No markdown formatting.
    No code blocks.
    No backticks.
    No extra explanation.
    Start your response with [ and end with ]
    """

    request_body = {
        "url": "https://news.ycombinator.com/jobs",
        "goal": goal,
        "browser_profile": "lite"
    }

    streaming_url = None
    run_id = None
    jobs = []

    timeout = httpx.Timeout(
        connect=60.0,
        read=360.0,
        write=60.0,
        pool=60.0
    )

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            async with client.stream(
                "POST",
                TINYFISH_URL,
                headers={
                    "X-API-Key": TINYFISH_API_KEY,
                    "Content-Type": "application/json",
                    "Accept": "text/event-stream",
                },
                json=request_body
            ) as response:

                print(f"TinyFish status: {response.status_code}")

                if response.status_code != 200:
                    body = await response.aread()
                    raise HTTPException(
                        status_code=response.status_code,
                        detail=f"TinyFish error: {body.decode()}"
                    )

                async for line in response.aiter_lines():
                    print(f"EVENT: {repr(line[:150])}")

                    if not line.strip():
                        continue
                    if not line.startswith("data: "):
                        continue

                    data = line[6:].strip()
                    if not data or data == "[DONE]":
                        continue

                    try:
                        event = json.loads(data)
                        event_type = event.get("type", "")

                        if event_type == "STREAMING_URL":
                            streaming_url = (
                                event.get("streaming_url") or
                                event.get("streamingUrl")
                            )
                            run_id = (
                                event.get("run_id") or
                                event.get("runId")
                            )
                            print(f"Streaming URL received")

                        elif event_type == "COMPLETE":
                            result = event.get("result", {})
                            print(f"COMPLETE result: "
                                  f"{str(result)[:400]}")

                            raw_jobs = []

                            if isinstance(result, list):
                                raw_jobs = result

                            elif isinstance(result, dict):
                                for key in ["result", "jobs", "listings",
                                           "results", "data",
                                           "items", "postings"]:
                                    if key in result:
                                        raw_jobs = result[key]
                                        break

                            elif isinstance(result, str):
                                clean = result.strip()
                                for prefix in ["```json", "```"]:
                                    if clean.startswith(prefix):
                                        clean = clean[len(prefix):]
                                if clean.endswith("```"):
                                    clean = clean[:-3]
                                clean = clean.strip()
                                try:
                                    parsed = json.loads(clean)
                                    if isinstance(parsed, list):
                                        raw_jobs = parsed
                                    elif isinstance(parsed, dict):
                                        for key in ["jobs",
                                                   "listings",
                                                   "results"]:
                                            if key in parsed:
                                                raw_jobs = parsed[key]
                                                break
                                except json.JSONDecodeError as je:
                                    print(f"Could not parse: {je}")
                                    print(f"Raw: {clean[:300]}")

                            for j in raw_jobs:
                                if isinstance(j, dict):
                                    tags = j.get("tags", [])
                                    if isinstance(tags, str):
                                        tags = [tags]
                                    jobs.append(JobListing(
                                        title=str(j.get("title",
                                              j.get("role",
                                              j.get("position",
                                              "Unknown Role")))),
                                        company=str(j.get("company",
                                                j.get("company_name",
                                                "Unknown"))),
                                        location=str(j.get("location",
                                                 j.get("city",
                                                 "Remote"))),
                                        salary=str(j.get("salary",
                                              j.get("compensation",
                                              j.get("pay", "")))),
                                        url=str(j.get("url",
                                           j.get("link",
                                           j.get("href", "")))),
                                        description=str(
                                            j.get("description",
                                            j.get("summary",
                                            j.get("about", "")))),
                                        tags=tags
                                    ))

                            print(f"Extracted {len(jobs)} jobs")
                            break

                        elif event_type in ["FAILED", "CANCELLED",
                                           "ERROR"]:
                            print(f"Run ended: {event_type}")
                            print(f"Details: {str(event)[:200]}")
                            break

                    except json.JSONDecodeError as e:
                        print(f"JSON parse error: {e}")
                        continue

    except httpx.ReadError as e:
        print(f"ReadError: {e}")
        if not streaming_url:
            raise HTTPException(
                status_code=500,
                detail=f"Connection dropped: {str(e)}"
            )
    except httpx.TimeoutException:
        if not streaming_url:
            raise HTTPException(
                status_code=500,
                detail="TinyFish timed out"
            )
    except Exception as e:
        print(f"Unexpected error: {type(e).__name__}: {e}")
        if not streaming_url:
            raise HTTPException(
                status_code=500,
                detail=str(e)
            )

    if not streaming_url:
        raise HTTPException(
            status_code=500,
            detail="No streaming URL from TinyFish"
        )

    return AgentRunResponse(
        streamingUrl=streaming_url,
        runId=run_id or "",
        jobs=jobs,
        status="complete" if jobs else "running"
    )

@router.get("/health")
async def health():
    return {
        "status": "ok",
        "tinyfish_key_set": bool(TINYFISH_API_KEY),
        "platform": "news.ycombinator.com/jobs",
        "profile": "lite"
    }
@router.get("/run-status/{run_id}")
async def get_run_status(run_id: str):
    """
    Polls TinyFish for the status of a completed run
    and returns extracted job data.
    For now returns mock completion — 
    real polling will be added later.
    """
    return {
        "runId": run_id,
        "status": "running",
        "jobs": []
    }
