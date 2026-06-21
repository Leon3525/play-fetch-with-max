        // --- QUIZ DATA ENGINE ---
        const questions = [
            { type: "text", q: "What is the chemical formula of a water molecule?", a: "H2O" },
            { type: "choice", q: "The saxophone is a member of which instrument family?", c: ["A) Brass", "B) Woodwind", "C) Percussion", "D) Strings"], a: 1 },
            { type: "choice", q: "Which three ingredients are essential to create fire?", c: ["A) Oxygen, Carbon Dioxide, Heat", "B) Fuel, Oxygen, Heat", "C) Fuel, Spark, Carbon", "D) Light, Heat, Oxygen"], a: 1 },
            { type: "choice", q: "True or False: The Atlantic Ocean is the largest ocean on Earth.", c: ["True", "False"], a: 1 },
            { type: "choice", q: "Which planet in our solar system is known for its prominent, massive ring system?", c: ["A) Mars", "B) Jupiter", "C) Saturn", "D) Neptune"], a: 2 },
            { type: "choice", q: "True or False: Sound travels faster through water than it does through air.", c: ["True", "False"], a: 0 },
            { type: "choice", q: "Who was the first person to step onto the moon?", c: ["A) Buzz Aldrin", "B) Yuri Gagarin", "C) Neil Armstrong", "D) John Glenn"], a: 2 },
            { type: "text", q: "What is a word called that is spelled the same backwards as forwards?", a: "PALINDROME" },
            { type: "choice", q: "What is the primary source of energy for Earth's climate system?", c: ["A) Earth's core", "B) The Sun", "C) Volcanic activity", "D) Tidal waves"], a: 1 },
            { type: "choice", q: "Beagles belong to which specific breed group?", c: ["A) Toy", "B) Working", "C) Hound", "D) Terrier"], a: 2 }
        ];

        // --- GAME STATES ---
        let currentQuestionIndex = 0;
        let totalYards = 0;
        let meterInterval = null;
        let tickerPosition = 0;
        let tickerDirection = 2.5;
        let isMeterActive = false;
        let activeQuestionType = null;

        // --- CENTRAL KEYBOARD CONTROLLER ---
        window.addEventListener('keydown', (e) => {
            if (e.code === "Space" && isMeterActive) {
                e.preventDefault();
                lockMeter();
            }
            if (e.key === "Enter" && activeQuestionType === "text") {
                const txtInput = document.getElementById('text-answer');
                if (txtInput && document.activeElement === txtInput) {
                    checkTextAnswer();
                }
            }
            if (activeQuestionType === "choice" && ["1","2","3","4"].includes(e.key)) {
                const selectionIndex = parseInt(e.key) - 1;
                const gridButtons = document.querySelectorAll('.choice-btn');
                if(gridButtons[selectionIndex]) {
                    checkChoiceAnswer(selectionIndex);
                }
            }
            if ((e.key === "r" || e.key === "R") && !document.getElementById('game-screen').classList.contains('hidden') && activeQuestionType !== "text") {
                startGame();
            }
        });

        function showScreen(screenId) {
            document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
            const target = document.getElementById(screenId);
            target.classList.remove('hidden');
        }

        function startGame() {
            clearInterval(meterInterval);
            isMeterActive = false;
            currentQuestionIndex = 0;
            totalYards = 0;
            resetPositions();
            showScreen('game-screen');
            updateDashboard();
            loadQuestion();
        }

        function updateDashboard() {
            document.getElementById('q-counter').innerText = `Question: ${currentQuestionIndex + 1} / 10`;
            document.getElementById('yard-counter').innerText = `Total Distance: ${totalYards} / 500 yds`;
        }

        function resetPositions() {
            const ball = document.getElementById('ball-sprite');
            const max = document.getElementById('max-sprite');
            
            ball.style.display = 'block';
            ball.style.left = '8%';
            ball.style.bottom = '22%';
            
            max.style.transition = 'none';
            max.style.left = '13%';
            max.style.bottom = '15%';
            max.innerText = "🐶";
        }

        // --- QUESTION HANDLING ---
        function loadQuestion() {
            if (currentQuestionIndex >= questions.length) {
                endGame();
                return;
            }
            
            updateDashboard();
            resetPositions();
            
            const qData = questions[currentQuestionIndex];
            const qTextElem = document.getElementById('question-text');
            const inputContainer = document.getElementById('input-container');
            
            qTextElem.innerText = qData.q;
            inputContainer.innerHTML = ''; 
            activeQuestionType = qData.type;

            if (qData.type === "text") {
                inputContainer.innerHTML = `
                    <input type="text" id="text-answer" class="retro-input" placeholder="TYPE HERE & HIT ENTER..." autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false">
                    <button class="retro-btn" style="margin-top:0; padding:10px;" onclick="checkTextAnswer()">SUBMIT</button>
                `;
            } else if (qData.type === "choice") {
                const grid = document.createElement('div');
                grid.className = 'choices-grid';
                qData.c.forEach((choice, idx) => {
                    grid.innerHTML += `<button class="choice-btn" onclick="checkChoiceAnswer(${idx})">${choice}</button>`;
                });
                inputContainer.appendChild(grid);
            }
        }

        function checkTextAnswer() {
            const userAns = document.getElementById('text-answer').value.trim().toUpperCase();
            const correctAns = questions[currentQuestionIndex].a.toUpperCase();
            activeQuestionType = null; 
            if (userAns === correctAns) {
                handleCorrectAnswer();
            } else {
                handleWrongAnswer();
            }
        }

        function checkChoiceAnswer(selectedIndex) {
            activeQuestionType = null; 
            if (selectedIndex === questions[currentQuestionIndex].a) {
                handleCorrectAnswer();
            } else {
                handleWrongAnswer();
            }
        }

        function handleCorrectAnswer() {
            const qTextElem = document.getElementById('question-text');
            const inputContainer = document.getElementById('input-container');
            
            qTextElem.innerText = "CORRECT! PRESS SPACEBAR OR CLICK THE BUTTON TO THROW!";
            inputContainer.innerHTML = `<button class="retro-btn" id="action-throw-btn" style="margin-top:0;" onclick="lockMeter()">LOCK AND THROW (SPACE)</button>`;
            
            document.getElementById('meter-container').classList.remove('hidden');
            startMeter();
        }

        function handleWrongAnswer() {
            const qTextElem = document.getElementById('question-text');
            document.getElementById('input-container').innerHTML = '';
            
            qTextElem.innerText = "INCORRECT! Max looks confused. Moving to the next question...";
            
            setTimeout(() => {
                currentQuestionIndex++;
                loadQuestion();
            }, 2500);
        }

        // --- METER LOGIC ---
        function startMeter() {
            tickerPosition = 0;
            tickerDirection = 3; 
            isMeterActive = true;
            
            meterInterval = setInterval(() => {
                tickerPosition += tickerDirection;
                if (tickerPosition >= 100 || tickerPosition <= 0) {
                    tickerDirection *= -1; 
                }
                document.getElementById('meter-ticker').style.left = tickerPosition + '%';
            }, 20);
        }

        function lockMeter() {
            if (!isMeterActive) return;
            isMeterActive = false;
            clearInterval(meterInterval);
            document.getElementById('meter-container').classList.add('hidden');

            let distance = 0;
            let targetLeftPercent = 0;

            if (tickerPosition >= 30 && tickerPosition <= 70) {
                distance = Math.floor(Math.random() * 21) + 60; 
                targetLeftPercent = 70 + Math.random() * 15;   
            } else if (tickerPosition < 30) {
                distance = Math.floor(Math.random() * 21) + 10; 
                targetLeftPercent = 20 + Math.random() * 15;   
            } else {
                distance = Math.floor(Math.random() * 11) + 2;  
                targetLeftPercent = 15 + Math.random() * 5;    
            }

            totalYards += distance;
            animateFlightAndFetch(targetLeftPercent, distance);
        }

        // --- ANIMATIONS ---
        function animateFlightAndFetch(targetX, actualYards) {
            document.getElementById('question-text').innerText = `Leon threw it ${actualYards} yards!`;
            document.getElementById('input-container').innerHTML = '';

            const ball = document.getElementById('ball-sprite');

            const startX = 8;     
            const startBottom = 22; 
            let progress = 0;
            
            const flightInterval = setInterval(() => {
                progress += 0.04;
                if (progress >= 1) {
                    progress = 1;
                    clearInterval(flightInterval);
                    
                    setTimeout(() => { maxFetchChase(targetX); }, 150);
                }

                const currentX = startX + (targetX - startX) * progress;
                const currentBottom = startBottom + (targetX - startX) * 0.3 * Math.sin(progress * Math.PI);

                ball.style.left = currentX + '%';
                ball.style.bottom = currentBottom + '%';
            }, 25);
        }

        function maxFetchChase(targetX) {
            const ball = document.getElementById('ball-sprite');
            const max = document.getElementById('max-sprite');
            
            document.getElementById('question-text').innerText = "Go get it, Max!";

            max.style.transition = "left 1.4s cubic-bezier(0.25, 1, 0.5, 1)";
            max.style.left = (targetX - 2) + '%'; 

            setTimeout(() => {
                document.getElementById('question-text').innerText = "Max got the ball!";
                ball.style.display = 'none'; 
                max.innerText = "🐶🎾";      

                setTimeout(() => {
                    document.getElementById('question-text').innerText = "Bringing it back to Leon!";
                    max.style.transition = "left 1.4s ease-in-out";
                    max.style.left = '13%'; 

                    setTimeout(() => {
                        max.innerText = "🐶"; 
                        currentQuestionIndex++;
                        loadQuestion();
                    }, 1500);

                }, 700); 

            }, 1400); 
        }

        function endGame() {
            showScreen('title-screen');
            const titleH1 = document.querySelector('#title-screen h1');
            
            if (totalYards >= 500) {
                titleH1.innerHTML = `🏆 YOU WIN!<br>TOTAL: ${totalYards} YDS<br>MAX IS HEALTHY!`;
            } else {
                titleH1.innerHTML = `😢 GAME OVER<br>TOTAL: ${totalYards} YDS<br>NEED 500 YDS!`;
            }
            const replayBtn = document.querySelector('#title-screen .retro-btn');
            replayBtn.innerText = "PLAY AGAIN";
        }
