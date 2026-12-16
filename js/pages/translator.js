import { languages } from "../../data/languages.mjs";
import { createState, setSource, setTarget, swapLanguages, setText, countCharacters } from "./translation-state.mjs";

const source = document.getElementById("source-language");
const target = document.getElementById("target-language");
const swap = document.getElementById("swap-languages");
const input = document.getElementById("source-text");
const inputLabel = document.querySelector('label[for="source-text"]');
const clear = document.getElementById("clear-source");
const count = document.getElementById("character-count");
const result = document.getElementById("translation-result");
const feedback = document.getElementById("local-feedback");
const formElements = [source, target, swap, input, inputLabel, clear, count, result, feedback];

if (formElements.every(Boolean)) {
  let state = createState(source.value, input.value);
  const render = () => {
    source.value = state.source;
    target.value = state.target;
    input.lang = languages[state.source].lang;
    inputLabel.textContent = languages[state.source].inputLabel;
    if (input.value !== state.text) input.value = state.text;
    count.textContent = countCharacters(state.text).toLocaleString("ko-KR") + "자";
    clear.disabled = state.text.length === 0;
    result.textContent = "번역 결과가 여기에 표시됩니다.";
  };
  const announceDirection = () => {
    feedback.textContent = languages[state.source].label + " → " + languages[state.target].label + "로 변경되었습니다. 원문은 유지됩니다.";
  };
  source.addEventListener("change", () => {
    state = setSource(state, source.value);
    render();
    announceDirection();
  });
  target.addEventListener("change", () => {
    state = setTarget(state, target.value);
    render();
    announceDirection();
  });
  swap.addEventListener("click", () => {
    state = swapLanguages(state);
    render();
    announceDirection();
  });
  input.addEventListener("input", () => {
    state = setText(state, input.value);
    render();
    feedback.textContent = "";
  });
  clear.addEventListener("click", () => {
    state = setText(state, "");
    render();
    feedback.textContent = "원문을 삭제했습니다.";
    input.focus();
  });
  render();
  source.disabled = false;
  target.disabled = false;
  swap.disabled = false;
}
