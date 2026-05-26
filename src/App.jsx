import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import "@fortawesome/fontawesome-free/css/all.min.css";

import "./App.css";

const levels = [
  {
    type: "mcq",
    title: "MCQ Quiz",
    icon: "🧠",
    questions: [
      {
        q: "There are ______ types of families.",
        img: "/images/family.png",
        options: [
          "4️⃣|Four",
          "2️⃣|Two",
          "3️⃣|Three",
          "5️⃣|Five",
        ],
        correct: 2,
      },
      {
        q: "A house protects us from ______.",
        img: "/images/house.png",
        options: [
          "👥|Relatives",
          "🌧️|Rain",
          "🤝|Friends",
          "❌|None",
        ],
        correct: 1,
      },
    ],
  },

  {
    type: "fill",
    title: "Fill in the Blanks",
    icon: "✏️",
    questions: [
      {
        q: "We cook food in the ______.",
        answer: "kitchen",
        img: "/images/kitchen.png",
      },
      {
        q: "We brush teeth in the ______.",
        answer: "bathroom",
        img: "/images/bathroom1.png",
      },
    ],
  },

  {
    type: "truefalse",
    title: "True or False",
    icon: "✅",
    questions: [
      {
        q: "We sleep in the bedroom.",
        img: "/images/bedroom.png",
        correct: true,
      },
      {
        q: "We cook food in bathroom.",
        img: "/images/kitchen.png",
        correct: false,
      },
    ],
  },
];

export default function App() {

  const [screen, setScreen] = useState("home");
  const [currentLevel, setCurrentLevel] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answers, setAnswers] = useState([]);
  const [score, setScore] = useState(0);

  const [popup, setPopup] = useState({
    show: false,
    correct: true,
  });

  const [inputValue, setInputValue] = useState("");

  const [unlockedLevels, setUnlockedLevels] = useState(() => {
    const save = localStorage.getItem("unlockLevels");
    return save ? JSON.parse(save) : [0];
  });

  useEffect(() => {
    localStorage.setItem(
      "unlockLevels",
      JSON.stringify(unlockedLevels)
    );
  }, [unlockedLevels]);

  useEffect(() => {
    setAnswers(
      Array(
        levels[currentLevel].questions.length
      ).fill(null)
    );
  }, [currentLevel]);

  const level = levels[currentLevel];
  const q = level.questions[currentQuestion];

  // function playSound(type) {
  //   const audio = new Audio(
  //     type === "correct"
  //       ? "/sounds/correct.mp3"
  //       : "/sounds/wrong.mp3"
  //   );

  //   audio.play();
  // }

  function playSound(type){

  const sound = new Audio(
    type === "correct"
      ? "/sounds/correct.wav"
      : "/sounds/wrong.wav"
  );

  sound.volume = 0.5;

  sound.play();
}
  function showPopup(correct) {

    setPopup({
      show: true,
      correct,
    });

    setTimeout(() => {

      setPopup({
        show: false,
        correct: true,
      });

    }, 1400);
  }

  function startLevel(index) {

    if (!unlockedLevels.includes(index)) return;

    setCurrentLevel(index);
    setCurrentQuestion(0);
    setScore(0);
    setInputValue("");

    setAnswers(
      Array(levels[index].questions.length).fill(null)
    );

    setScreen("quiz");
  }

  function handleMCQ(index) {

    if (answers[currentQuestion] !== null) return;

    if (index === q.correct) {

      const arr = [...answers];
      arr[currentQuestion] = true;

      setAnswers(arr);

      setScore((p) => p + 1);

      playSound("correct");

      confetti({
        particleCount: 60,
        spread: 90,
        origin: { y: 0.7 },
      });

      showPopup(true);

    } else {

      playSound("wrong");
      showPopup(false);
    }
  }

  function handleFillSubmit() {

    if (answers[currentQuestion] !== null) return;

    if (
      inputValue.trim().toLowerCase() ===
      q.answer.toLowerCase()
    ) {

      const arr = [...answers];
      arr[currentQuestion] = true;

      setAnswers(arr);

      setScore((p) => p + 1);

      playSound("correct");

      confetti({
        particleCount: 60,
        spread: 90,
      });

      showPopup(true);

    } else {

      playSound("wrong");
      showPopup(false);

      setInputValue("");
    }
  }

  function handleTF(val) {

    if (answers[currentQuestion] !== null) return;

    if (val === q.correct) {

      const arr = [...answers];
      arr[currentQuestion] = true;

      setAnswers(arr);

      setScore((p) => p + 1);

      playSound("correct");

      confetti({
        particleCount: 60,
        spread: 90,
      });

      showPopup(true);

    } else {

      playSound("wrong");
      showPopup(false);
    }
  }

  function nextQuestion() {

    if (
      currentQuestion <
      level.questions.length - 1
    ) {

      setCurrentQuestion((p) => p + 1);
      setInputValue("");

    } else {

      confetti({
        particleCount: 200,
        spread: 150,
      });

      if (
        currentLevel < levels.length - 1 &&
        !unlockedLevels.includes(currentLevel + 1)
      ) {
        setUnlockedLevels((p) => [
          ...p,
          currentLevel + 1,
        ]);
      }

      setScreen("complete");
    }
  }

  function prevQuestion() {

    if (currentQuestion === 0) {

      setScreen("home");

    } else {

      setCurrentQuestion((p) => p - 1);
    }
  }

  return (
    <>
      {/* bubbles */}

      <div className="bg-bubbles">
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
      </div>

      {/* HOME */}

      {screen === "home" && (

        <div className="home-board">

          <div className="app-title-container">
            <h1 className="app-title">
              🎓 Fun Quiz Adventure
            </h1>
          </div>

          <div className="level-grid">

            {levels.map((lvl, i) => {

              const unlocked =
                unlockedLevels.includes(i);

              return (

                <div
                  key={i}
                  className={`level-card-3d ${
                    !unlocked ? "locked" : ""
                  }`}
                  onClick={() => startLevel(i)}
                >

                  <div className="level-card-icon">
                    {unlocked ? lvl.icon : "🔒"}
                  </div>

                  <h3 className="level-card-title">
                    Level {i + 1}
                  </h3>

                  <p className="level-card-desc">
                    {lvl.title}
                  </p>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* QUIZ */}

      {screen === "quiz" && (

        <div className="quiz-wrapper">

          <div
            key={currentQuestion}
            className="question-card-flip"
          >

            <h2 className="question-text-spec">
              {q.q}
            </h2>

            <div className="question-image-box">
              <img src={q.img} alt="" />
            </div>

            {/* MCQ */}

            {level.type === "mcq" && (

              <div className="options-grid-spec">

                {q.options.map((opt, i) => {

                  const [emoji, text] =
                    opt.split("|");

                  return (

                    <div
                      key={i}
                      className={`option-card-fold ${
                        answers[currentQuestion] &&
                        i === q.correct
                          ? "correct"
                          : ""
                      }`}
                      onClick={() => handleMCQ(i)}
                    >

                      <div className="option-emoji">
                        {emoji}
                      </div>

                      <div className="option-label-text">
                        {text}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

            {/* FILL BLANKS */}

            {level.type === "fill" && (

              <div className="fill-box">

                <input
                  type="text"
                  placeholder="Type answer..."
                  value={inputValue}
                  onChange={(e) =>
                    setInputValue(e.target.value)
                  }
                />

                <button onClick={handleFillSubmit}>
                  Submit
                </button>

              </div>
            )}

            {/* TRUE FALSE */}

            {level.type === "truefalse" && (

              <div className="tf-grid">

                <button
                  className="tf-btn true"
                  onClick={() => handleTF(true)}
                >
                  ✅ TRUE
                </button>

                <button
                  className="tf-btn false"
                  onClick={() => handleTF(false)}
                >
                  ❌ FALSE
                </button>

              </div>
            )}
          </div>

          {/* NAV */}

          <div className="nav-controls-grid">

            <button
              className="btn-spec prev-blue"
              onClick={prevQuestion}
            >
              <i className="fa-solid fa-angles-left"></i>

              {currentQuestion === 0
                ? " Home"
                : " Prev"}
            </button>

            <button
              className="btn-spec next-orange"
              onClick={nextQuestion}
              disabled={
                answers[currentQuestion] === null
              }
            >
              Next

              <i className="fa-solid fa-angles-right"></i>
            </button>

          </div>
        </div>
      )}

      {/* POPUP */}

      {popup.show && (

        <div className="backdrop-spec">

          <div
            className={`popup-spec-card ${
              popup.correct
                ? "popup-correct-card"
                : "popup-wrong-card"
            }`}
          >

            <div className="popup-emoji">
              {popup.correct
                ? "🎉😊"
                : "🥲"}
            </div>

            <h3>
              {popup.correct
                ? "Great Job!"
                : "Oops!"}
            </h3>

            <p>
              {popup.correct
                ? "You got it right!"
                : "Try Again!"}
            </p>

          </div>
        </div>
      )}

      {/* COMPLETE */}

      {screen === "complete" && (

        <div className="complete-spec-backdrop">

          <div className="complete-spec-box">

            <h2>
              🎉 Level Complete!
            </h2>

            <div className="stars-score-container">
              {"⭐".repeat(score)}
            </div>

            <p>
              Your Score : {score} /{" "}
              {level.questions.length}
            </p>

            <button
              className="btn-popup-action tertiary-home"
              onClick={() => setScreen("home")}
            >
              Home Board
            </button>

          </div>
        </div>
      )}
    </>
  );
}