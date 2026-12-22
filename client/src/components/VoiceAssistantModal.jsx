import { useState } from "react";
import { useDoseCare } from "../context/DoseCareContext";
import { IconClose, IconMic } from "./Icons";

function VoiceAssistantModal() {
  const {
    voiceModalOpen,
    setVoiceModalOpen,
    medicines,
    computed,
    markDoseTaken,
    snoozeDose,
  } = useDoseCare();

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("Tap the microphone or try a quick command");
  const [reply, setReply] = useState(
    "I can mark doses taken, snooze reminders, or check refills."
  );

  if (!voiceModalOpen) return null;

  const processCommand = (text) => {
    const clean = text.toLowerCase();
    setTranscript(`"${text}"`);

    if (clean.includes("taken") || clean.includes("complete") || clean.includes("mark")) {
      const due = medicines.find(
        (m) =>
          (clean.includes(m.name.toLowerCase()) || m.status === "Due Now" || m.status === "Upcoming") &&
          m.status !== "Taken"
      );
      if (due) {
        markDoseTaken(due.id);
        setReply(`Done! Marked ${due.name} (${due.dosage}) as taken. Your adherence is now ${Math.min(100, computed.overallAdherence + 2)}%.`);
        return;
      }
      setReply("All scheduled doses are already marked as taken today!");
      return;
    }

    if (clean.includes("snooze")) {
      const target = medicines.find(
        (m) => m.status === "Due Now" || m.status === "Upcoming"
      );
      if (target) {
        snoozeDose(target.id, 15);
        setReply(`Snoozed ${target.name} for 15 minutes. I will nudge you gently.`);
        return;
      }
      setReply("There is no due dose to snooze right now.");
      return;
    }

    if (clean.includes("refill") || clean.includes("stock")) {
      if (computed.lowStockMedicines.length > 0) {
        const names = computed.lowStockMedicines
          .map((m) => `${m.name} (${m.stockRemaining} left)`)
          .join(", ");
        setReply(`Refill heads-up: ${names}. Visit Analytics & Refills to restock.`);
      } else {
        setReply("All your medicine stocks are healthy for more than 7 days.");
      }
      return;
    }

    if (clean.includes("next") || clean.includes("due") || clean.includes("schedule")) {
      const nextMed = medicines.find(
        (m) => m.status === "Due Now" || m.status === "Upcoming" || m.status === "Snoozed"
      );
      if (nextMed) {
        setReply(
          `Your next dose is ${nextMed.name} (${nextMed.dosage}) at ${nextMed.time} (${nextMed.food}).`
        );
      } else {
        setReply("You have completed all doses scheduled for today!");
      }
      return;
    }

    setReply(
      `Today's status: ${computed.takenCount} of ${computed.todayTotal} doses taken (${computed.overallAdherence}% adherence).`
    );
  };

  const startVoiceCapture = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setListening(true);
      setTranscript("Listening (Smart Demo Mode)...");
      setTimeout(() => {
        setListening(false);
        processCommand("What is my next due medicine?");
      }, 1100);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    setListening(true);
    setTranscript("Listening...");

    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      setListening(false);
      processCommand(spoken);
    };

    recognition.onerror = () => {
      setListening(false);
      processCommand("What is my next due medicine?");
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  const quickCommands = [
    "What is my next due dose?",
    "Mark Amlodipine as taken",
    "Snooze my current dose 15 minutes",
    "Check refill status",
  ];

  return (
    <div
      className="dc-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="DoseCare Voice Assistant"
      onClick={() => setVoiceModalOpen(false)}
    >
      <div className="dc-voice-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dc-voice-modal-head">
          <div>
            <span className="dc-badge dc-badge-sage">Voice Care Companion</span>
            <h2 style={{ fontSize: "1.2rem", marginTop: 6 }}>
              DoseCare Voice Assistant
            </h2>
          </div>

          <button
            type="button"
            className="dc-notif-btn"
            onClick={() => setVoiceModalOpen(false)}
            aria-label="Close voice assistant"
          >
            <IconClose size={18} />
          </button>
        </div>

        <div className="dc-voice-orb-area">
          <button
            type="button"
            className={`dc-voice-orb-btn ${listening ? "listening" : ""}`}
            onClick={startVoiceCapture}
            aria-label={listening ? "Listening" : "Activate microphone"}
          >
            <IconMic size={30} />
          </button>

          <p className="dc-voice-transcript">{transcript}</p>
          <p className="dc-voice-response">{reply}</p>
        </div>

        <div>
          <p
            style={{
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "var(--dc-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Try a quick voice command
          </p>

          <div className="dc-voice-chips">
            {quickCommands.map((cmd) => (
              <button
                type="button"
                key={cmd}
                className="dc-voice-chip"
                onClick={() => processCommand(cmd)}
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default VoiceAssistantModal;
