import { useState } from "react"
import { Navbar } from "@/components/sections/Navbar"
import { Button } from "@/components/ui/button"
import { 
  Play, 
  AlertCircle, 
  CheckCircle2,
  ExternalLink,
  RotateCcw
} from "lucide-react"

interface JobListing {
  title: string
  company: string
  location: string
  salary: string
  url: string
  description: string
  tags: string[]
}

export function AgentView() {
  const [searchQuery, setSearchQuery] = useState("AI engineer")
  const [isRunning, setIsRunning] = useState(false)
  const [streamingUrl, setStreamingUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState("")
  const [jobs, setJobs] = useState<JobListing[]>([])
  const [jobsLoading, setJobsLoading] = useState(false)
  const [runComplete, setRunComplete] = useState(false)

  const handleRunAgent = async () => {
    setIsRunning(true)
    setError(null)
    setStreamingUrl(null)
    setJobs([])
    setRunComplete(false)
    setStatus("Connecting to TinyFish...")

    try {
      const response = await fetch(
        "http://localhost:8000/api/run-agent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            searchQuery: searchQuery,
            jobType: "Engineering"
          })
        }
      )

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.detail || "Agent run failed")
      }

      const data = await response.json()
      
      // Set streaming URL immediately for iframe
      setStreamingUrl(data.streamingUrl)
      setStatus("Agent is running — watch the live browser below")

      // Set jobs if they came back with the response
      if (data.jobs && data.jobs.length > 0) {
        const cleanedJobs = data.jobs.map((job: JobListing) => ({
          ...job,
          salary: job.salary === null || 
                  job.salary === "null" ? "" : String(job.salary)
        }))
        setJobs(cleanedJobs)
        setRunComplete(true)
        setStatus(
          `Run complete — ${cleanedJobs.length} jobs extracted`
        )
      } else {
        // Jobs not ready yet — show polling message
        setJobsLoading(true)
        setStatus(
          "Agent running... job results will appear when complete"
        )
        
        // Poll every 10 seconds for up to 5 minutes
        let attempts = 0
        const maxAttempts = 30
        
        const pollInterval = setInterval(async () => {
          attempts++
          try {
            const statusRes = await fetch(
              `http://localhost:8000/api/run-status/${data.runId}`
            )
            const statusData = await statusRes.json()
            
            if (statusData.jobs && statusData.jobs.length > 0) {
              const cleanedJobs = statusData.jobs.map(
                (job: JobListing) => ({
                  ...job,
                  salary: job.salary === null || 
                          job.salary === "null" 
                          ? "" : String(job.salary)
                })
              )
              setJobs(cleanedJobs)
              setRunComplete(true)
              setJobsLoading(false)
              setStatus(
                `Complete — ${cleanedJobs.length} jobs found`
              )
              clearInterval(pollInterval)
            } else if (attempts >= maxAttempts) {
              setJobsLoading(false)
              setStatus("Run timed out — try running again")
              clearInterval(pollInterval)
            }
          } catch (e) {
            console.error("Poll error:", e)
          }
        }, 10000)
      }

    } catch (err: unknown) {
      const message = err instanceof Error 
        ? err.message 
        : "Failed to start agent"
      setError(message)
      setIsRunning(false)
      setStatus("")
    }
  }

  const handleReset = () => {
    setIsRunning(false)
    setStreamingUrl(null)
    setError(null)
    setStatus("")
    setJobs([])
    setJobsLoading(false)
    setRunComplete(false)
  }

  return (
    <div className="min-h-screen bg-steel">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 pt-24 pb-16">
        
        {/* Header */}
        <div className="mb-8">
          <div className="font-mono text-xs text-accent 
                          uppercase tracking-widest mb-2">
            // Live Agent — Powered by TinyFish
          </div>
          <h1 className="font-display font-900 text-4xl 
                         uppercase text-bg mb-1">
            WATCH YOUR AGENT WORK
          </h1>
          <p className="font-body text-sm text-bg/50">
            Real browser. Real YC Jobs. Real extraction.
          </p>
        </div>

        {/* Config form — show when not running */}
        {!isRunning && !streamingUrl && (
          <div className="border border-bg/10 rounded-2xl 
                          p-6 bg-steelLight mb-6">
            <div className="font-display font-700 text-base 
                            uppercase tracking-wide text-bg mb-4">
              CONFIGURE AGENT RUN
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 
                            gap-4 mb-4">
              <div>
                <label className="font-mono text-xs text-bg/50 
                                  uppercase tracking-widest 
                                  block mb-2">
                  SEARCH QUERY
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="AI engineer, ML, Python..."
                  className="w-full rounded-lg bg-steel 
                             border border-bg/15 px-4 h-11
                             font-body text-sm text-bg 
                             placeholder:text-bg/30
                             focus:outline-none 
                             focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="font-mono text-xs text-bg/50 
                                  uppercase tracking-widest 
                                  block mb-2">
                  PLATFORM
                </label>
                <div className="w-full rounded-lg bg-steel 
                               border border-bg/15 px-4 h-11
                               font-body text-sm text-bg/50
                               flex items-center">
                  YC Jobs — news.ycombinator.com/jobs
                </div>
              </div>
            </div>
            <Button
              onClick={handleRunAgent}
              className="w-full h-12 text-base"
              disabled={isRunning}
            >
              <Play size={16} />
              RUN AGENT ON YC JOBS
            </Button>
          </div>
        )}

        {/* Loading state */}
        {isRunning && !streamingUrl && (
          <div className="border border-bg/10 rounded-2xl p-10 
                          bg-steelLight flex flex-col 
                          items-center justify-center gap-4 
                          min-h-[200px] mb-6">
            <div className="w-10 h-10 rounded-full border-2 
                            border-bg/20 border-t-accent 
                            animate-spin" />
            <div className="font-display font-700 text-lg 
                            uppercase text-bg">
              CONNECTING TO TINYFISH...
            </div>
            <div className="font-mono text-xs text-bg/40">
              {status}
            </div>
          </div>
        )}

        {/* Live browser iframe */}
        {streamingUrl && (
          <div className="mb-6">
            <div className="flex items-center 
                            justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full 
                                bg-green-400 animate-pulse" />
                <span className="font-mono text-xs text-bg/60">
                  Agent running live
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-bg/30">
                  {status}
                </span>
                <button
                  onClick={handleReset}
                  className="font-mono text-xs text-bg/40 
                             hover:text-bg/70 flex items-center 
                             gap-1 transition-colors"
                >
                  <RotateCcw size={12} />
                  Reset
                </button>
              </div>
            </div>

            {/* Iframe */}
            <div className="relative rounded-xl overflow-hidden 
                            border border-bg/10"
                 style={{ paddingBottom: "56.25%", height: 0 }}>
              <iframe
                src={streamingUrl}
                title="TinyFish Live Browser"
                style={{
                  position: "absolute",
                  top: 0, left: 0,
                  width: "100%", height: "100%",
                  border: "none"
                }}
                allow="autoplay"
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mt-4">
              <Button
                variant="outline"
                onClick={handleReset}
                className="border-bg/20 text-bg/60 
                           hover:border-bg/40 hover:text-bg"
              >
                Stop Agent
              </Button>
              <Button
                variant="outline"
                onClick={handleRunAgent}
                className="border-bg/20 text-bg/60 
                           hover:border-bg/40 hover:text-bg"
              >
                Run Again
              </Button>
            </div>
          </div>
        )}

        {/* Jobs loading indicator */}
        {jobsLoading && (
          <div className="border border-bg/10 rounded-xl p-4 
                          bg-steelLight flex items-center 
                          gap-3 mb-6">
            <div className="w-4 h-4 rounded-full border-2 
                            border-bg/20 border-t-accent 
                            animate-spin flex-shrink-0" />
            <div>
              <div className="font-mono text-xs text-bg/60 
                              uppercase tracking-widest">
                Waiting for agent to complete extraction...
              </div>
              <div className="font-body text-xs text-bg/30 mt-0.5">
                This may take 1-3 minutes. 
                Job cards will appear automatically.
              </div>
            </div>
          </div>
        )}

        {/* Job cards */}
        {jobs.length > 0 && (
          <div>
            <div className="flex items-center 
                            justify-between mb-4">
              <div>
                <div className="font-mono text-xs text-accent 
                                uppercase tracking-widest mb-1">
                  // Extracted Job Listings
                </div>
                <div className="font-display font-900 text-2xl 
                                uppercase text-bg">
                  {jobs.length} ROLES FOUND
                </div>
              </div>
              {runComplete && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} 
                                className="text-green-400" />
                  <span className="font-mono text-xs 
                                   text-green-400 uppercase 
                                   tracking-widest">
                    Extraction Complete
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 
                            gap-3 mb-6">
              {jobs.map((job, index) => (
                <div
                  key={index}
                  className="border border-bg/10 rounded-xl 
                             p-5 bg-steelLight 
                             hover:border-bg/25 
                             hover:bg-steel/80 
                             transition-all duration-300 
                             group cursor-pointer"
                  onClick={() => 
                    job.url && window.open(job.url, "_blank")
                  }
                >
                  <div className="flex items-start 
                                  justify-between gap-3 mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-800 
                                      text-base uppercase 
                                      tracking-wide text-bg 
                                      leading-tight mb-1">
                        {job.title}
                      </div>
                      <div className="font-body text-sm 
                                      text-bg/60">
                        {job.company}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-full 
                                    bg-accent/20 
                                    border border-accent/30
                                    flex items-center 
                                    justify-center flex-shrink-0">
                      <span className="font-display font-900 
                                       text-xs text-accent">
                        {index + 1}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 
                                  mb-3 flex-wrap">
                    <span className="font-mono text-xs 
                                     text-bg/50">
                      {job.location || "Remote"}
                    </span>
                    {job.salary && job.salary !== "null" && 
                     job.salary !== "" && (
                      <>
                        <span className="text-bg/20 text-xs">
                          ·
                        </span>
                        <span className="font-mono text-xs 
                                         text-green-400">
                          {job.salary}
                        </span>
                      </>
                    )}
                  </div>

                  {job.description && (
                    <div className="font-body text-xs 
                                    text-bg/50 leading-relaxed 
                                    mb-3 line-clamp-2">
                      {job.description}
                    </div>
                  )}

                  {job.tags && job.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {job.tags.slice(0, 4).map((tag, ti) => (
                        <span
                          key={ti}
                          className="font-mono text-xs px-2 
                                     py-0.5 rounded-full 
                                     bg-bg/8 border border-bg/15 
                                     text-bg/50"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 border-t border-bg/8 
                                  flex items-center 
                                  justify-between">
                    <span className="font-mono text-xs 
                                     text-bg/30 uppercase 
                                     tracking-widest">
                      YC Jobs
                    </span>
                    <div className="flex items-center gap-1
                                    opacity-0 
                                    group-hover:opacity-100 
                                    transition-opacity">
                      <ExternalLink size={12} 
                                    className="text-accent" />
                      <span className="font-mono text-xs 
                                       text-accent">
                        View role
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Next step banner */}
            <div className="border border-accent/20 
                            bg-accent/5 rounded-xl p-4 
                            flex items-center gap-3">
              <div className="w-2 h-2 rounded-full 
                              bg-accent flex-shrink-0" />
              <div>
                <div className="font-display font-700 text-sm 
                                uppercase tracking-wide 
                                text-bg mb-0.5">
                  Next — Gemini Fit Scoring
                </div>
                <div className="font-body text-xs text-bg/50">
                  Each role will be scored 0–100 against 
                  your profile using Gemini 2.0 Flash.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="border border-red-500/30 
                          bg-red-500/10 rounded-xl p-4 
                          flex items-start gap-3">
            <AlertCircle size={18} 
                         className="text-red-400 flex-shrink-0 
                                    mt-0.5" />
            <div>
              <div className="font-display font-700 text-sm 
                              uppercase text-red-400 mb-1">
                AGENT ERROR
              </div>
              <div className="font-body text-sm text-bg/60">
                {error}
              </div>
              <div className="font-body text-xs text-bg/40 mt-2">
                Make sure the FastAPI backend is running 
                on port 8000.
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setError(null)
                  setIsRunning(false)
                }}
                className="mt-3 border-bg/20 text-bg/60 
                           text-xs h-8"
              >
                TRY AGAIN
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default AgentView
