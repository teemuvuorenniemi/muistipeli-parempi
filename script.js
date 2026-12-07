import { data } from "./data.js";

const gameBoard = document.getElementById("game-board");
const restartBtn = document.getElementById("restart-btn");
const playAgainBtn = document.getElementById("play-again-btn");
const difficultyChangeBtn = document.getElementById("difficulty-change-btn");
const allAttempts = document.getElementById("modal-score");

const winModal = document.getElementById("win-modal");
const chooseDifficultyModal = document.getElementById("choose-difficulty");

const difficultyEasyBtn = document.getElementById("easy");
const difficultyMediumBtn = document.getElementById("medium");
const difficultyHardBtn = document.getElementById("hard");

const confettiCanvas = document.getElementById("confetti-canvas");
const findPairSound = new Audio("./sounds/soittokello.mp3");
const failedFlipSound = new Audio("./sounds/aanitorvi2.mp3");
const winSound = new Audio("./sounds/piano3.mp3");

difficultyChangeBtn.addEventListener("click", setGame);
difficultyEasyBtn.addEventListener("click", difficulty);
difficultyMediumBtn.addEventListener("click", difficulty);
difficultyHardBtn.addEventListener("click", difficulty);
restartBtn.addEventListener("click", restart);
playAgainBtn.addEventListener("click", restart);
chooseDifficultyModal.addEventListener("keydown", resetEscKey);
winModal.addEventListener("keydown", resetEscKey);

const myConfetti = window.confetti.create(confettiCanvas, { resize: true });

const flipDurationMs = 1000;
const winSoundMs = 5000;
const winFadeMs = 1000;

const cardList = data.cards;

let timeOutId;
let soundTimeOutId;
let fadeInterval;

let attempts = 0;
let pairCount = 0;

let lockBoard = false;

let flippedCards = [];
let matchedCards = [];
let currentCards = [];

function setGame() {
	resetGameState();
	chooseDifficultyModal.showModal();
}

function difficulty(e) {
	const targetID = e.target.id;

	if (targetID === difficultyEasyBtn.id) {
		pairCount = 4;
	} else if (targetID === difficultyMediumBtn.id) {
		pairCount = 6;
	} else if (targetID === difficultyHardBtn.id) {
		pairCount = 8;
	}

	setGameBoard();
}

function setGameBoard() {
	chooseDifficultyModal.close();

	cardList.sort(() => Math.random() - 0.5);
	currentCards = cardList.slice(0, pairCount);

	const board = [...currentCards, ...currentCards];
	board.sort(() => Math.random() - 0.5);

	board.forEach((card) => {
		const cardContainer = document.createElement("div");
		cardContainer.classList.add("card-container");
		cardContainer.dataset.name = card.name;

		const cardFrontImg = document.createElement("img");
		cardFrontImg.classList.add("card-front");
		cardFrontImg.setAttribute("src", card.image);

		const backImage = document.createElement("img");
		backImage.classList.add("card-back");
		backImage.setAttribute("src", data.settings.cardBack);

		cardContainer.append(cardFrontImg, backImage);
		gameBoard.appendChild(cardContainer);

		cardContainer.addEventListener("click", () => {
			if (lockBoard || cardFrontImg.classList.contains("visible") || cardFrontImg.classList.contains("correct")) return;

			cardFrontImg.classList.add("visible");
			flippedCards.push(cardContainer);

			if (flippedCards.length === 2) {
				checkPair();
			}
		});
	});
}

function checkPair() {
	const [cardOne, cardTwo] = flippedCards;

	attempts++;

	if (cardOne.dataset.name !== cardTwo.dataset.name) {
		lockBoard = true;
		playSound(failedFlipSound, flipDurationMs);
		timeOutId = setTimeout(() => {
			cardOne.querySelector(".card-front").classList.remove("visible");
			cardTwo.querySelector(".card-front").classList.remove("visible");
			lockBoard = false;
			flippedCards = [];
		}, flipDurationMs);
	} else {
		lockBoard = true;
		playSound(findPairSound, flipDurationMs);

		flippedCards.forEach((card) => {
			card.querySelector(".card-front").classList.remove("visible");
			card.querySelector(".card-front").classList.add("correct");
		});

		matchedCards.push(cardOne, cardTwo);

		timeOutId = setTimeout(() => {
			lockBoard = false;
		}, flipDurationMs);

		setTimeout(() => {
			checkForWin();
		}, 100);
		flippedCards = [];
	}
}

function checkForWin() {
	if (currentCards.length === matchedCards.length / 2) {
		allAttempts.textContent = attempts;
		playSound(winSound, winSoundMs, winFadeMs);
		winModal.showModal();

		myConfetti({
			particleCount: 250, // Konfettien määrä
			spread: 100, // Kuinka laajalle leviää
			origin: { y: 0.6 }, // Mistä korkeudesta ammutaan (0.6 = hieman keskikohdan alapuolelta)
			ticks: 450, // Tuplaa ajan, jonka konfetit pysyvät ruudulla! (oletus 200)
			gravity: 0.6, // Hitaampi, leijailevampi putoaminen (oletus 1)
		});
	}
}

function restart() {
	resetGameState();
	setGameBoard();
}

function playSound(sound, maxDuration, fade) {
	sound.currentTime = 0;
	sound.volume = 1;
	sound.play();

	soundTimeOutId = setTimeout(() => {
		if (!fade) {
			sound.pause();
			return;
		}

		const stepTime = 20;
		const steps = fade / stepTime;
		const volumeStep = sound.volume / steps;

		fadeInterval = setInterval(() => {
			if (sound.volume - volumeStep > 0) {
				sound.volume -= volumeStep;
			} else {
				sound.volume = 0;
				sound.pause();
				clearInterval(fadeInterval);
			}
		}, stepTime);
	}, maxDuration);
}

function resetGameState() {
	gameBoard.innerHTML = "";

	matchedCards = [];
	flippedCards = [];
	attempts = 0;

	lockBoard = false;

	clearTimeout(timeOutId);
	clearTimeout(soundTimeOutId);
	clearInterval(fadeInterval);

	winSound.pause();
	winSound.currentTime = 0;

	findPairSound.pause();
	findPairSound.currentTime = 0;

	failedFlipSound.pause();
	failedFlipSound.currentTime = 0;

	winModal.close();
}
function resetEscKey(e) {
	if (e.key === "Escape") {
		e.preventDefault();
	}
}

setGame();
