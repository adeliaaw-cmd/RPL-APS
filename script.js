
// ======================================
// AGISA PRINTING - SCRIPT ADMIN
// ======================================

// CEK LOGIN ADMIN
if (sessionStorage.getItem("adminLogin") !== "true") {
    window.location.href = "login.html";
}

// AMBIL DATA PESANAN
let orders = JSON.parse(localStorage.getItem("AGISAOrders")) || [];

// FORMAT RUPIAH
function rupiah(value) {
    return "Rp" + Number(value || 0).toLocaleString("id-ID");
}

// SIMPAN DATA
function save() {
    localStorage.setItem("AGISAOrders", JSON.stringify(orders));
    render();
}

// PINDAH HALAMAN
function showPage(page) {
    document.querySelectorAll(".page").forEach(function (item) {
        item.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    const titles = {
        dashboard: "Dashboard",
        pesanan: "Data Pesanan",
        pelanggan: "Data Pelanggan",
        laporan: "Rekap Pesanan",
        pengaturan: "Pengaturan Admin"
    };

    document.getElementById("pageTitle").textContent = titles[page];
    render();
}

// BUKA FORM PESANAN
function bukaForm() {
    document.getElementById("orderForm").reset();
    document.getElementById("editId").value = "";
    document.getElementById("formTitle").textContent = "Tambah Pesanan";
    document.getElementById("modal").style.display = "flex";
}

// SIMPAN PESANAN
document.getElementById("orderForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const id = document.getElementById("editId").value;

    const data = {
        id: id || Date.now().toString(),
        nama: document.getElementById("nama").value,
        hp: document.getElementById("hp").value,
        layanan: document.getElementById("layanan").value,
        jumlah: Number(document.getElementById("jumlah").value),
        harga: Number(document.getElementById("harga").value),
        status: document.getElementById("status").value,
        tanggal: new Date().toLocaleDateString("id-ID")
    };

    if (id) {
        const index = orders.findIndex(function (item) {
            return item.id === id;
        });

        if (index !== -1) {
            orders[index] = {
                ...orders[index],
                ...data
            };
        }
    } else {
        orders.unshift(data);
    }

    save();

    document.getElementById("modal").style.display = "none";
    document.getElementById("orderForm").reset();

    alert("Pesanan berhasil disimpan!");
});

// EDIT PESANAN
function editPesanan(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    document.getElementById("editId").value = data.id;
    document.getElementById("nama").value = data.nama || "";
    document.getElementById("hp").value = data.hp || "";
    document.getElementById("layanan").value = data.layanan || "";
    document.getElementById("jumlah").value = data.jumlah || 1;
    document.getElementById("harga").value = data.harga || 0;
    document.getElementById("status").value = data.status || "Menunggu";

    document.getElementById("formTitle").textContent = "Edit Pesanan";
    document.getElementById("modal").style.display = "flex";
}

// HAPUS PESANAN
function hapusPesanan(id) {
    if (confirm("Yakin ingin menghapus pesanan ini?")) {
        orders = orders.filter(function (item) {
            return item.id !== id;
        });

        save();
        alert("Pesanan berhasil dihapus!");
    }
}

// UBAH STATUS
function ubahStatus(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    const statusBaru = prompt(
        "Masukkan status: Menunggu, Diproses, atau Selesai",
        data.status
    );

    if (statusBaru === null) return;

    const pilihan = ["Menunggu", "Diproses", "Selesai"];

    if (!pilihan.includes(statusBaru)) {
        alert("Status tidak sesuai!");
        return;
    }

    data.status = statusBaru;
    save();
}

// UBAH HARGA
function ubahHarga(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    const hargaBaru = prompt("Masukkan harga baru:", data.harga || 0);

    if (hargaBaru === null || hargaBaru.trim() === "") return;

    if (isNaN(hargaBaru) || Number(hargaBaru) < 0) {
        alert("Harga tidak valid!");
        return;
    }

    data.harga = Number(hargaBaru);
    save();
}

// LIHAT DETAIL PESANAN
function lihatDetail(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    document.getElementById("detailContent").innerHTML = `
        <p><b>Nama:</b> ${data.nama || "-"}</p>
        <p><b>Nomor HP:</b> ${data.hp || "-"}</p>
        <p><b>Layanan:</b> ${data.layanan || "-"}</p>
        <p><b>Jumlah:</b> ${data.jumlah || 0}</p>
        <p><b>Harga:</b> ${rupiah(data.harga)}</p>
        <p><b>Status:</b> ${data.status || "-"}</p>
        <p><b>Tanggal:</b> ${data.tanggal || "-"}</p>
    `;

    document.getElementById("detailModal").style.display = "flex";
}

// CETAK NOTA
function cetakNota(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    const isiNota = `
        <h2>AGISA PRINTING</h2>
        <p>Nota Pemesanan</p>
        <hr>
        <p>Nama: ${data.nama || "-"}</p>
        <p>No HP: ${data.hp || "-"}</p>
        <p>Layanan: ${data.layanan || "-"}</p>
        <p>Jumlah: ${data.jumlah || 0}</p>
        <p>Harga: ${rupiah(data.harga)}</p>
        <p>Status: ${data.status || "-"}</p>
        <p>Tanggal: ${data.tanggal || "-"}</p>
        <hr>
        <p>Terima kasih telah menggunakan jasa kami.</p>
    `;

    const jendela = window.open("", "", "width=600,height=600");

    jendela.document.write(`
        <html>
        <head><title>Nota AGISA Printing</title></head>
        <body style="font-family:Arial;padding:25px">
            ${isiNota}
        </body>
        </html>
    `);

    jendela.document.close();
    jendela.print();
}

// TAMPILKAN DATA
function render() {
    // DASHBOARD
    document.getElementById("total").textContent = orders.length;

    document.getElementById("waiting").textContent =
        orders.filter(item => item.status === "Menunggu").length;

    document.getElementById("processing").textContent =
        orders.filter(item => item.status === "Diproses").length;

    document.getElementById("done").textContent =
        orders.filter(item => item.status === "Selesai").length;

    // PESANAN TERBARU
    document.getElementById("recent").innerHTML = orders.slice(0, 5).map(item => `
        <tr>
            <td>${item.nama || "-"}</td>
            <td>${item.layanan || "-"}</td>
            <td>${item.jumlah || 0}</td>
            <td>${item.status || "-"}</td>
        </tr>
    `).join("");

    // TABEL PESANAN
    const pencarian = document.getElementById("search").value.toLowerCase();

    const hasil = orders.filter(item =>
        (item.nama || "").toLowerCase().includes(pencarian) ||
        (item.layanan || "").toLowerCase().includes(pencarian)
    );

    document.getElementById("orders").innerHTML = hasil.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.nama || "-"}</td>
            <td>${item.hp || "-"}</td>
            <td>${item.layanan || "-"}</td>
            <td>${item.jumlah || 0}</td>
            <td>${rupiah(item.harga)}</td>
            <td>${item.status || "-"}</td>
            <td>
                <div class="tombol-aksi">
                    <button class="btn" onclick="lihatDetail('${item.id}')">Detail</button>
                    <button class="btn" onclick="editPesanan('${item.id}')">Edit</button>
                    <button class="btn" onclick="ubahStatus('${item.id}')">Status</button>
                    <button class="btn" onclick="ubahHarga('${item.id}')">Harga</button>
                    <button class="btn" onclick="cetakNota('${item.id}')">Nota</button>
                    <button class="btn btn-merah" onclick="hapusPesanan('${item.id}')">Hapus</button>
                </div>
            </td>
        </tr>
    `).join("");

    // DATA PELANGGAN
    const pelanggan = {};

    orders.forEach(item => {
        const nama = item.nama || "Tidak diketahui";

        if (!pelanggan[nama]) {
            pelanggan[nama] = {
                hp: item.hp || "-",
                total: 0
            };
        }

        pelanggan[nama].total++;
    });

    document.getElementById("customers").innerHTML =
        Object.entries(pelanggan).map(([nama, data], index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${nama}</td>
                <td>${data.hp}</td>
                <td>${data.total}</td>
            </tr>
        `).join("");

    // LAPORAN
    document.getElementById("reportTotal").textContent = orders.length;

    const pendapatan = orders.reduce((total, item) => {
        return total + Number(item.harga || 0);
    }, 0);

    document.getElementById("revenue").textContent = rupiah(pendapatan);

    document.getElementById("reports").innerHTML = orders.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.nama || "-"}</td>
            <td>${item.layanan || "-"}</td>
            <td>${item.jumlah || 0}</td>
            <td>${rupiah(item.harga)}</td>
            <td>${item.status || "-"}</td>
            <td>${item.tanggal || "-"}</td>
        </tr>
    `).join("");
}

// PENCARIAN PESANAN
document.getElementById("search").addEventListener("input", render);

// PENGATURAN ADMIN
document.getElementById("formPengaturan").addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("usernameBaru").value.trim();
    const password = document.getElementById("passwordBaru").value;

    if (!username || !password) {
        alert("Username dan password harus diisi!");
        return;
    }

    localStorage.setItem("adminUsername", username);
    localStorage.setItem("adminPassword", password);

    document.getElementById("pesanPengaturan").textContent =
        "Username dan password berhasil disimpan!";

    document.getElementById("formPengaturan").reset();
});

// LOGOUT
function logout() {
    if (confirm("Yakin ingin keluar dari halaman admin?")) {
        sessionStorage.removeItem("adminLogin");
        window.location.href = "login.html";
    }
}

// TAMPILKAN DATA AWAL
render();
