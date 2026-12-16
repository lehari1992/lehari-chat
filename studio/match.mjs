// Adapted from ChatbotX Community, copyright AhaChat LLC. See LICENSE-ChatbotX.
export function normalizeForMatch(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
}
export function levenshteinDistance(a, b) {
    const rows = a.length + 1;
    const cols = b.length + 1;
    const initialCell = (row, col)=>{
        if (row === 0) {
            return col;
        }
        return col === 0 ? row : 0;
    };
    const distances = Array.from({
        length: rows
    }, (_, i)=>Array.from({
            length: cols
        }, (_, j)=>initialCell(i, j)));
    for(let i = 1; i < rows; i++){
        for(let j = 1; j < cols; j++){
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            distances[i][j] = Math.min(distances[i - 1][j] + 1, distances[i][j - 1] + 1, distances[i - 1][j - 1] + cost);
        }
    }
    return distances[a.length][b.length];
}
const MAX_SIMILARITY_TEXT_LENGTH = 500;
const SIMILARITY_EDITS_DIVISOR = 5;
const WORD_SEPARATOR_RE = /[^\p{L}\p{N}]+/u;
const THUMBS_UP_NOISE_RE = /\s|\u{FE0F}|[\u{1F3FB}-\u{1F3FF}]/gu;
const THUMBS_UP_ONLY_RE = /^(?:\u{1F44D})+$/u;
const normalizeMessageText = (value)=>normalizeForMatch(value).replace(/\s+/g, " ").trim();
const splitWords = (value)=>value.split(WORD_SEPARATOR_RE).filter((word)=>word.length > 0);
const containsWholeWord = (text, keyword)=>{
    const keywordWords = splitWords(keyword);
    if (keywordWords.length === 0) {
        return text.includes(keyword);
    }
    const textWords = splitWords(text);
    for(let start = 0; start <= textWords.length - keywordWords.length; start++){
        if (keywordWords.every((word, offset)=>textWords[start + offset] === word)) {
            return true;
        }
    }
    return false;
};
const isSimilarTo = (text, keyword)=>{
    if (text === keyword) {
        return true;
    }
    if (text.length === 0 || keyword.length === 0 || text.length > MAX_SIMILARITY_TEXT_LENGTH || keyword.length > MAX_SIMILARITY_TEXT_LENGTH) {
        return false;
    }
    const longestLength = Math.max(text.length, keyword.length);
    const maxDistance = Math.floor(longestLength / SIMILARITY_EDITS_DIVISOR);
    if (Math.abs(text.length - keyword.length) > maxDistance) {
        return false;
    }
    return levenshteinDistance(text, keyword) <= maxDistance;
};
const matchesKeywordValue = (operator, text, keyword)=>{
    switch(operator){
        case "is":
            return text === keyword;
        case "similarTo":
            return isSimilarTo(text, keyword);
        case "containsWholeWord":
            return containsWholeWord(text, keyword);
        case "beginsWith":
            return text.startsWith(keyword);
        case "endsWith":
            return text.endsWith(keyword);
        default:
            return text.includes(keyword);
    }
};

export function match(mode,text,key){const q=normalizeMessageText(key);return !!q && matchesKeywordValue(mode,normalizeMessageText(text),q)}
