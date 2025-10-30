const screen = document.querySelector('.calculator-screen');
const keys = document.querySelector('.calculator-keys');

// Variabel global
let currentExpression = '';
// URL API yang digunakan
const API_URL_BASE = 'https://api.mathjs.org/v4/?expr=';

// Fungsi untuk memperbarui layar
function updateDisplay() {
    // Tampilkan '0' jika ekspresi kosong
    screen.value = currentExpression || '0';
}

// Fungsi untuk menangani input tombol
function inputKey(value) {
    if (currentExpression === 'Error' || currentExpression.includes('Kurang seimbang')) {
        currentExpression = ''; // Bersihkan status error
    }
    
    // Logika sederhana untuk mencegah operator/desimal berdekatan
    const lastChar = currentExpression.slice(-1);

    if (['+', '-', '*', '/'].includes(value)) {
        if (currentExpression === '' && value !== '-') return;
        
        if (['+', '-', '*', '/'].includes(lastChar)) {
            currentExpression = currentExpression.slice(0, -1) + value; // Ganti operator
        } else {
            currentExpression += value;
        }
    } else if (value === '.') {
        const parts = currentExpression.split(/[\+\-\*\/]/).pop();
        if (parts.includes('.')) return; 
        
        if (currentExpression === '' || ['+', '-', '*', '/'].includes(lastChar)) {
            currentExpression += '0.';
        } else {
            currentExpression += value;
        }
    } else {
        currentExpression += value;
    }

    updateDisplay();
}

// Fungsi untuk mereset kalkulator (AC)
function resetCalculator() {
    currentExpression = '';
    updateDisplay();
}

// Fungsi untuk menghapus karakter terakhir (DEL)
function backspace() {
    currentExpression = currentExpression.slice(0, -1);
    updateDisplay();
}

// Fungsi untuk mengecek keseimbangan kurung
function isBracketBalanced(expression) {
    let count = 0;
    for (let i = 0; i < expression.length; i++) {
        if (expression[i] === '(') {
            count++;
        } else if (expression[i] === ')') {
            count--;
        }
        if (count < 0) return false;
    }
    return count === 0;
}


// =========================================================
// FUNGSI INTI: MENGHITUNG DENGAN API
// =========================================================
async function calculateWithAPI() {
    if (currentExpression === '') return;

    if (!isBracketBalanced(currentExpression)) {
        currentExpression = 'Kurung tidak seimbang!';
        updateDisplay();
        return;
    }
    
    // 1. Persiapan Ekspresi
    // Ganti simbol tampilan dengan simbol yang dipahami API (Math.js)
    let expressionToSend = currentExpression.replace(/×/g, '*').replace(/÷/g, '/');
    
    // 2. Encode ekspresi dan buat URL lengkap
    const encodedExpression = encodeURIComponent(expressionToSend);
    const fullApiUrl = API_URL_BASE + encodedExpression; 

    // Tampilkan 'Loading...' dan nonaktifkan tombol
    screen.value = '...LOADING'; 
    keys.style.pointerEvents = 'none'; 

    try {
        const response = await fetch(fullApiUrl);
        
        if (!response.ok) {
            throw new Error(`Gagal menghubungi API: ${response.status}`);
        }
        
        // Asumsi API Math.js mengembalikan hasil sebagai teks (String)
        const resultText = await response.text(); 
        
        // 3. Tampilkan hasil
        currentExpression = resultText.toString();
        
    } catch (error) {
        console.error('Error perhitungan API:', error);
        currentExpression = 'Error';
    } finally {
        // SELALU AKTIFKAN KEMBALI tombol dan perbarui display
        keys.style.pointerEvents = 'auto'; 
        updateDisplay();
    }
}


// =========================================================
// EVENT LISTENER UTAMA
// =========================================================
keys.addEventListener('click', (event) => {
    const { target } = event;
    if (!target.matches('button')) return;

    const value = target.value;

    if (value === 'all-clear') {
        resetCalculator();
    } else if (value === 'del') {
        backspace();
    } else if (value === '=') {
        calculateWithAPI(); // Panggil fungsi API saat tombol = diklik
    } else if (value === '%') {
        // Persen: Karena logic % cukup kompleks, untuk API sederhana,
        // kita biarkan Math.js menanganinya (misalnya: 100 * 5%)
        inputKey(value);
    } else {
        inputKey(value);
    }
});

// Inisialisasi tampilan
updateDisplay();