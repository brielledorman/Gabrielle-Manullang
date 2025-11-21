/* script.js
   Penjelasan singkat: file ini mengatur semua logika kalkulator (klik tombol, keyboard, perhitungan, error handling).
   Komentar di setiap fungsi menjelaskan apa fungsinya dalam bahasa yang simple.
*/

document.addEventListener('DOMContentLoaded', () => {
  // Ambil elemen penting dari DOM
  const display = document.getElementById('display');          // layar kalkulator
  const statusImage = document.getElementById('statusImage');  // gambar status (normal/sukses/error)
  const buttons = document.querySelectorAll('.key');           // semua tombol

  // URL gambar untuk status (bisa ganti kalau mau)
  const imgNormal  = 'https://placehold.co/400x40/9AE6B4/064E3B?text=Kalkulator';
  const imgSuccess = 'https://placehold.co/400x40/34D399/064E3B?text=Sukses';
  const imgError   = 'https://placehold.co/400x40/FCA5A5/6B0404?text=Error';

  // Fungsi: ubah gambar status (dipanggil saat sukses/error/normal)
  function changeImage(state) {
    if (state === 'success') {
      statusImage.src = imgSuccess;
      statusImage.alt = 'Perhitungan sukses';
    } else if (state === 'error') {
      statusImage.src = imgError;
      statusImage.alt = 'Terjadi error';
    } else {
      statusImage.src = imgNormal;
      statusImage.alt = 'Kalkulator';
    }
  }

  // Fungsi: bersihkan layar (clear)
  function clearDisplay() {
    display.value = '';
    changeImage('normal');
  }

  // Fungsi: hapus karakter terakhir (DEL)
  function deleteLastChar() {
    display.value = display.value.slice(0, -1);
  }

  // Fungsi: tambahkan teks ke layar (untuk angka/operasi)
  function appendToDisplay(value) {
    display.value += value;
  }

  // Fungsi: hitung hasil ekspresi di layar
  function calculateResult() {
    // jika layar kosong -> tampilkan pesan error sementara
    if (display.value.trim() === '') {
      changeImage('error');
      display.value = 'Kosong!';
      setTimeout(clearDisplay, 1200);
      return;
    }

    try {
      // Ganti persen (%) jadi pembagian /100
      const expr = display.value.replace(/%/g, '/100');

      // PENTING: di sini kita pakai eval untuk memproses ekspresi sederhana.
      // Catatan singkat: eval beresiko kalau input dari user tidak dipercaya (XSS).
      // Untuk tugas kuliah lokal ini eval cukup, tapi di project produksi sebaiknya pakai parser matematika.
      let result = eval(expr);

      // cek apakah hasil valid (finite number)
      if (typeof result === 'number' && isFinite(result)) {
        // tampilkan hasil — jika hasil adalah integer besar, kita tetap tampilkan apa adanya
        display.value = result;
        changeImage('success');
      } else {
        throw new Error('Hasil tidak valid');
      }
    } catch (err) {
      // kalau error saat kalkulasi, tampilkan 'Error' lalu reset layar setelah sebentar
      console.error('Error kalkulasi:', err);
      display.value = 'Error';
      changeImage('error');
      setTimeout(clearDisplay, 1200);
    }
  }

  // Pasang event listener ke tiap tombol
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-value');

      switch (val) {
        case 'C':
          // Clear semua
          clearDisplay();
          break;
        case 'DEL':
          // Hapus karakter terakhir
          deleteLastChar();
          break;
        case '=':
          // Hitung hasil
          calculateResult();
          break;
        default:
          // Untuk angka/operasi biasa: jika sebelumnya status menunjukkan sukses/error,
          // kita bersihkan dulu supaya input baru tidak menempel ke pesan sukses/error.
          if (statusImage.src === imgSuccess || statusImage.src === imgError) {
            clearDisplay();
          }
          appendToDisplay(val);
      }
    });
  });

  // Keyboard support: supaya bisa pakai keyboard juga (angka, ., + - * / % Enter Backspace Esc)
  document.addEventListener('keydown', (e) => {
    const k = e.key;

    if ((k >= '0' && k <= '9') || k === '.' || k === '+' || k === '-' || k === '*' || k === '/' || k === '%') {
      if (statusImage.src === imgSuccess || statusImage.src === imgError) clearDisplay();
      appendToDisplay(k);
      e.preventDefault();
    } else if (k === 'Enter' || k === '=') {
      calculateResult();
      e.preventDefault();
    } else if (k === 'Backspace') {
      deleteLastChar();
      e.preventDefault();
    } else if (k === 'Escape' || k.toLowerCase() === 'c') {
      clearDisplay();
      e.preventDefault();
    }
  });

  // Atur status awal
  changeImage('normal');
});