import { useRef, useState } from "react"
import { z } from "zod"

const taskSchema = z.object({
  text: z.string().min(3, "El texto debe tener al menos 3 caracteres").max(200, "El texto no puede superar los 200 caracteres"),
})

export const TaskInput = ({ onAdd }) => {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [isValid, setIsValid] = useState(false)
  const recognitionRef = useRef(null)

  const validate = (value) => {
    const ok = taskSchema.safeParse({ text: value.trim() }).success
    setIsValid(ok)
    return ok
  }

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert("Tu navegador no soporta reconocimiento de voz (usá Chrome de escritorio)")
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = "es-AR"
    recognition.continuous = false
    recognition.interimResults = true

    recognition.onresult = (event) => {
      const text = Array.from(event.results).map(r => r[0]?.transcript ?? "").join(" ")
      recognitionRef.current._lastText = text
      setTranscript(text)
      validate(text)
    }

    recognition.onerror = (e) => {
      console.error("Speech error:", e)
      setListening(false)
    }

    recognition.onend = () => {
      setListening(false)
      const text = (recognitionRef.current?._lastText ?? transcript).trim()
      if (validate(text)) {
        onAdd(text)
        setTranscript("")
        setIsValid(false)
      }
    }

    recognitionRef.current = recognition
    recognitionRef.current._lastText = ""

    try {
      recognition.start()
      setListening(true)
    } catch (err) {
      console.error("No se pudo iniciar el reconocimiento:", err)
    }
  }

  const stopListening = () => {
    try {
      recognitionRef.current?.stop()
    } catch {}
  }

  const handleConfirm = () => {
    const text = transcript.trim()
    if (validate(text)) {
      onAdd(text)
      setTranscript("")
      setIsValid(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-center">
        {!listening ? (
          <button
            onClick={startListening}
            className="relative grid h-28 w-28 place-items-center rounded-full bg-white/20 backdrop-blur border border-white/30 shadow-lg hover:scale-105 transition"
          >
            <span className="absolute inline-block h-[110%] w-[110%] rounded-full animate-ping bg-purple-400/30" />
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="44" height="44" className="fill-white/90">
              <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 14 0h-2ZM11 19.95V22h2v-2.05A8.001 8.001 0 0 0 20 12h-2a6 6 0 1 1-12 0H4a8.001 8.001 0 0 0 7 7.95Z" />
            </svg>
          </button>
        ) : (
          <button
            onClick={stopListening}
            className="relative grid h-28 w-28 place-items-center rounded-full bg-rose-500/80 backdrop-blur border border-white/30 shadow-lg hover:scale-105 transition"
          >
            <span className="absolute inline-block h-[110%] w-[110%] rounded-full animate-ping bg-rose-400/30" />
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="44" height="44" className="fill-white">
              <path d="M8 7h8v10H8z" />
            </svg>
          </button>
        )}
      </div>

      {/* Panel de transcripción */}
      {transcript && (
        <div className="mx-auto mt-6 w/full max-w-md rounded-2xl border border-white/25 bg-white/20 p-4 text-white backdrop-blur">
          <label className="mb-2 block text-sm opacity-90">Transcripción</label>
          <textarea
            value={transcript}
            rows={3}
            className="w-full resize-none rounded-xl bg-white/10 p-3 outline-none ring-1 ring-white/20 placeholder-white/60"
            placeholder="Tu nota..."
            onChange={(e) => { setTranscript(e.target.value); validate(e.target.value) }}
          />
          <div className="mt-3 flex items-center justify-between">
            <span className={`text-sm ${isValid ? "text-emerald-200" : "text-rose-200"}`}>
              {isValid ? "Listo para guardar" : "Mín. 3 caracteres"}
            </span>
            <button onClick={handleConfirm} className="px-4 py-2 rounded-full bg-purple-600/90 hover:bg-purple-700 text-white shadow">
              Confirmar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
