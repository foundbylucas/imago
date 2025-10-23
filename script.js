// Mapping des symboles à synthés et notes
const symbolMap = {
  '-': { note: 'C4', synth: 'AMSynth' },
  '.': { note: 'E4', synth: 'FMSynth' },
  '+': { note: 'G4', synth: 'Synth' }, // PluckSynth remplacé par Synth simple
  '#': { note: 'B4', synth: 'AMSynth' },
  ' ': null
};

// Déclaration des synthés
let synths = {};
let reverb;

// Initialisation audio sécurisée
function initAudio() {
  if (Tone.context.state !== 'running') {
    Tone.start().then(() => {
      // PolySynth avec synthés Monophonic
      synths = {
        AMSynth: new Tone.PolySynth(Tone.AMSynth, {
          envelope: { attack: 0.2, decay: 0.2, sustain: 0.4, release: 0.6 }
        }).toDestination(),
        FMSynth: new Tone.PolySynth(Tone.FMSynth, {
          envelope: { attack: 0.15, decay: 0.2, sustain: 0.3, release: 0.5 }
        }).toDestination(),
        Synth: new Tone.PolySynth(Tone.Synth, {
          envelope: { attack: 0.1, decay: 0.1, sustain: 0.3, release: 0.4 }
        }).toDestination()
      };

      // Reverb pour tous les synthés
      reverb = new Tone.Reverb({ decay: 2, wet: 0.3 }).toDestination();
      Object.values(synths).forEach(s => s.connect(reverb));
    }).catch(err => {
      console.error("Erreur lors du démarrage de l'audio :", err);
    });
  }
}

// Fonction qui joue l'ASCII
function playASCII() {
  if (!synths || Object.keys(synths).length === 0) {
    console.warn("Synthés non initialisés !");
    return;
  }

  const ascii = document.getElementById('asciiInput').value;
  const lines = ascii.split('\n');
  const maxCols = Math.max(...lines.map(line => line.length));
  const stepDuration = 0.12;
  let currentTime = Tone.now();

  for (let col = 0; col < maxCols; col++) {
    const notesToPlay = [];

    for (let row = 0; row < lines.length; row++) {
      const char = lines[row][col] || ' ';
      const map = symbolMap[char];
      if (map) notesToPlay.push(map);
    }

    if (notesToPlay.length > 0) {
      // Mini-arpège pour éviter saturation
      notesToPlay.forEach((item, index) => {
        const synth = synths[item.synth];
        synth.triggerAttackRelease(item.note, stepDuration * 0.9, currentTime + index * 0.03);
      });
    }

    currentTime += stepDuration;
  }
}

// Lien avec le bouton
document.getElementById('playButton').addEventListener('click', () => {
  initAudio();
  setTimeout(() => {
    playASCII();
  }, 100); // petit délai pour s'assurer que l'audio est initialisé
});
