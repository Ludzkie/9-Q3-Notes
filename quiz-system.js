(function () {
    "use strict";

    function setupSharedQuiz(mount) {
        if (mount.dataset.enhanced === "true") return;
        mount.dataset.enhanced = "true";

        const config = window.SUBJECT_QUIZ;
        if (!config || !Array.isArray(config.questions)) return;

        mount.innerHTML = `
            <div class="quiz-dashboard">
                <div class="quiz-dashboard-brand">
                    <span class="quiz-dashboard-title">${config.title || "Practice Quiz"}</span>
                    <div class="quiz-dashboard-progress-track"><div class="quiz-dashboard-progress"></div></div>
                </div>
                <div class="quiz-stat"><span>Progress</span><strong class="quiz-progress-count">0 / ${config.questions.length}</strong></div>
                <div class="quiz-stat"><span>Correct</span><strong class="quiz-score-value">0 / ${config.questions.length}</strong></div>
            </div>
            <form id="quiz-form">
                ${config.questions.map((item, questionIndex) => `
                    <fieldset class="quiz-question ${questionIndex === 0 ? "is-active" : "quiz-paged"}" data-question="${questionIndex}">
                        <legend>${questionIndex + 1}. ${item.question}</legend>
                        ${item.options.map((option, optionIndex) => `
                            <label class="quiz-option">
                                <input type="radio" name="question-${questionIndex}" value="${optionIndex}">
                                ${option}
                            </label>
                        `).join("")}
                        <div class="quiz-feedback" aria-live="polite"></div>
                        <span class="quiz-key-hint">Tip: press 1–${item.options.length} to choose an answer.</span>
                    </fieldset>
                `).join("")}
                <div class="quiz-navigation">
                    <button type="button" class="quiz-prev" disabled>Previous</button>
                    <button type="button" class="quiz-next">Next</button>
                </div>
                <div class="quiz-actions">
                    <button type="submit">Check My Answers</button>
                    <button type="button" id="quiz-reset">Reset Quiz</button>
                </div>
                <div class="quiz-result" aria-live="polite"></div>
            </form>
        `;

        const form = mount.querySelector("#quiz-form");
        const result = mount.querySelector(".quiz-result");
        const progress = mount.querySelector(".quiz-dashboard-progress");
        const progressCount = mount.querySelector(".quiz-progress-count");
        const scoreValue = mount.querySelector(".quiz-score-value");
        let currentIndex = 0;

        function showQuestion(index) {
            const questions = Array.from(mount.querySelectorAll(".quiz-question"));
            currentIndex = Math.max(0, Math.min(index, questions.length - 1));
            questions.forEach((question, i) => {
                question.classList.toggle("is-active", i === currentIndex);
                question.classList.add("quiz-paged");
            });
            mount.querySelector(".quiz-prev").disabled = currentIndex === 0;
            mount.querySelector(".quiz-next").disabled = currentIndex === questions.length - 1;
        }

        function updateProgress() {
            const answered = config.questions.filter((_, i) =>
                form.querySelector(`input[name="question-${i}"]:checked`)
            ).length;
            progress.style.width = `${(answered / config.questions.length) * 100}%`;
            progressCount.textContent = `${answered} / ${config.questions.length}`;
        }

        mount.querySelectorAll(".quiz-option").forEach(label => {
            label.addEventListener("click", () => {
                label.closest(".quiz-question").querySelectorAll(".quiz-option")
                    .forEach(option => option.classList.remove("quiz-selected"));
                label.classList.add("quiz-selected");
                updateProgress();
            });
        });

        mount.querySelector(".quiz-prev").addEventListener("click", () => showQuestion(currentIndex - 1));
        mount.querySelector(".quiz-next").addEventListener("click", () => showQuestion(currentIndex + 1));
        mount.addEventListener("keydown", event => {
            if (!/^[1-9]$/.test(event.key)) return;
            const question = mount.querySelector(".quiz-question.is-active");
            const radio = question && question.querySelectorAll('input[type="radio"]')[Number(event.key) - 1];
            if (radio) radio.click();
        });

        form.addEventListener("submit", event => {
            event.preventDefault();
            let score = 0;
            config.questions.forEach((item, questionIndex) => {
                const fieldset = mount.querySelector(`[data-question="${questionIndex}"]`);
                const feedback = fieldset.querySelector(".quiz-feedback");
                const selected = form.querySelector(`input[name="question-${questionIndex}"]:checked`);
                const selectedIndex = selected ? Number(selected.value) : -1;
                feedback.className = "quiz-feedback";
                if (selectedIndex === item.answer) {
                    score++;
                    feedback.classList.add("correct");
                    feedback.textContent = "Correct!";
                } else {
                    feedback.classList.add("wrong");
                    feedback.textContent = `Correct answer: ${item.options[item.answer]}${item.explanation ? " — " + item.explanation : ""}`;
                }
            });
            scoreValue.textContent = `${score} / ${config.questions.length}`;
            result.textContent = `Correct answers: ${score} / ${config.questions.length}`;
        });

        mount.querySelector("#quiz-reset").addEventListener("click", () => {
            form.reset();
            result.textContent = "";
            scoreValue.textContent = `0 / ${config.questions.length}`;
            progress.style.width = "0";
            progressCount.textContent = `0 / ${config.questions.length}`;
            mount.querySelectorAll(".quiz-feedback").forEach(feedback => {
                feedback.className = "quiz-feedback";
                feedback.textContent = "";
            });
            mount.querySelectorAll(".quiz-option").forEach(option => option.classList.remove("quiz-selected"));
            showQuestion(0);
        });
        showQuestion(0);
    }

    function setupLegacyQuiz(box) {
        if (box.dataset.enhanced === "true") return;
        box.dataset.enhanced = "true";

        const subjectTitle = document.querySelector("h1")?.textContent.trim() || "Practice Quiz";
        const dashboard = document.createElement("div");
        dashboard.className = "quiz-dashboard";
        dashboard.innerHTML = `
            <div class="quiz-dashboard-brand">
                <span class="quiz-dashboard-title">${subjectTitle}</span>
                <div class="quiz-dashboard-progress-track"><div class="quiz-dashboard-progress"></div></div>
            </div>
            <div class="quiz-stat"><span>Progress</span><strong class="quiz-progress-count">0 / 0</strong></div>
            <div class="quiz-stat"><span>Correct</span><strong class="quiz-score-value">0 / 0</strong></div>
        `;
        box.insertBefore(dashboard, box.firstChild);
        let currentIndex = 0;

        function countAnswered() {
            return Array.from(box.querySelectorAll(".quiz-question"))
                .filter(question => question.querySelector("input:checked")).length;
        }

        function showQuestion(index) {
            const questions = Array.from(box.querySelectorAll(".quiz-question"));
            if (!questions.length) return;
            currentIndex = Math.max(0, Math.min(index, questions.length - 1));
            questions.forEach((question, i) => {
                question.classList.toggle("is-active", i === currentIndex);
                question.classList.add("quiz-paged");
            });
            const prev = box.querySelector(".quiz-prev");
            const next = box.querySelector(".quiz-next");
            if (prev) prev.disabled = currentIndex === 0;
            if (next) next.disabled = currentIndex === questions.length - 1;
            dashboard.querySelector(".quiz-progress-count").textContent = `${countAnswered()} / ${questions.length}`;
            dashboard.querySelector(".quiz-dashboard-progress").style.width =
                `${questions.length ? (countAnswered() / questions.length) * 100 : 0}%`;
        }

        function refreshQuestions() {
            const questions = Array.from(box.querySelectorAll(".quiz-question"));
            if (!questions.length) return;
            if (!box.querySelector(".quiz-navigation")) {
                const navigation = document.createElement("div");
                navigation.className = "quiz-navigation";
                navigation.innerHTML = '<button type="button" class="quiz-prev" disabled>Previous</button><button type="button" class="quiz-next">Next</button>';
                const checkButton = box.querySelector('[id^="btn-check"]');
                if (checkButton) checkButton.before(navigation);
                else box.appendChild(navigation);
                navigation.querySelector(".quiz-prev").addEventListener("click", () => showQuestion(currentIndex - 1));
                navigation.querySelector(".quiz-next").addEventListener("click", () => showQuestion(currentIndex + 1));
            }
            showQuestion(Math.min(currentIndex, questions.length - 1));
        }

        box.addEventListener("change", event => {
            if (!event.target.matches("input[type='radio'], input[type='checkbox'], input[type='text'], textarea")) return;
            box.querySelectorAll(".quiz-option").forEach(option => option.classList.remove("quiz-selected"));
            if (event.target.closest(".quiz-option")) event.target.closest(".quiz-option").classList.add("quiz-selected");
            showQuestion(currentIndex);
        });
        box.addEventListener("keydown", event => {
            if (!/^[1-9]$/.test(event.key)) return;
            const active = box.querySelector(".quiz-question.is-active");
            const radio = active && active.querySelectorAll('input[type="radio"]')[Number(event.key) - 1];
            if (radio) radio.click();
        });

        const observer = new MutationObserver(() => {
            refreshQuestions();
            const scoreText = box.querySelector('[id$="score"], #quiz-score');
            if (scoreText && /\d/.test(scoreText.textContent)) {
                const match = scoreText.textContent.match(/(\d+)\s*\/\s*(\d+)/);
                if (match) {
                    dashboard.querySelector(".quiz-score-value").textContent = `${match[1]} / ${match[2]}`;
                }
            }
        });
        observer.observe(box, { subtree: true, childList: true, characterData: true });
        refreshQuestions();
    }

    document.querySelectorAll("[data-quiz-system]").forEach(setupSharedQuiz);
    document.querySelectorAll(".quiz-box").forEach(setupLegacyQuiz);
})();



