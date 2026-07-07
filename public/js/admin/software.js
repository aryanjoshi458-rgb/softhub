document.addEventListener("DOMContentLoaded", () => {
    // Modal Logic
    const addBtn = document.getElementById("addSoftwareBtn");
    const modal = document.getElementById("softwareModal");
    const closeBtn = document.getElementById("closeSoftwareModal");
    const cancelBtn = document.getElementById("cancelSoftwareBtn");
    const form = document.getElementById("softwareForm");
    const modalTitle = document.getElementById("modalTitle");

    function openModal(isEdit = false) {
        modal.classList.add("active");
        if(!isEdit) {
            modalTitle.textContent = "Add New Software";
            form.reset();
            document.getElementById("swId").value = "";
        } else {
            modalTitle.textContent = "Edit Software";
        }
    }

    function closeModal() {
        modal.classList.remove("active");
        form.reset();
    }

    if (addBtn) addBtn.addEventListener("click", () => openModal(false));
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });
    }

    async function fetchSoftware() {
        try {
            const res = await fetch("/api/software");
            const data = await res.json();
            renderTable(data);
        } catch (e) {
            console.error("Failed to fetch software", e);
        }
    }

    function renderTable(softwareList) {
        const tbody = document.getElementById("softwareTableBody");
        if (!tbody) return;
        tbody.innerHTML = "";

        softwareList.forEach(sw => {
            const discount = sw.originalPrice ? Math.round(((sw.originalPrice - sw.price) / sw.originalPrice) * 100) : 0;
            const tr = document.createElement("tr");
            
            let iconHtml = "";
            if (sw.iconUrl) {
                iconHtml = `<img src="${sw.iconUrl}" alt="Icon" style="width: 100%; height: 100%; object-fit: contain;">`;
            } else if (sw.imageUrls && sw.imageUrls.length > 0) {
                iconHtml = `<img src="${sw.imageUrls[0]}" alt="Image" style="width: 100%; height: 100%; object-fit: contain;">`;
            } else if (sw.imageUrl) {
                iconHtml = `<img src="${sw.imageUrl}" alt="Icon" style="width: 100%; height: 100%; object-fit: contain;">`;
            } else {
                iconHtml = sw.iconText || "📦";
            }

            tr.innerHTML = `
                <td>
                    <div class="sw-icon-preview" style="background-color: ${sw.iconColor || '#f8fafc'}; overflow: hidden;">
                        ${iconHtml}
                    </div>
                </td>
                <td><strong>${sw.name}</strong></td>
                <td>${sw.category || sw.cat}</td>
                <td>₹${sw.price}</td>
                <td>${discount}%</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-edit" title="Edit" data-id="${sw.id}"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-icon btn-delete" title="Delete" data-id="${sw.id}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Add event listeners for edit and delete
        document.querySelectorAll(".btn-edit").forEach(btn => {
            btn.addEventListener("click", (e) => handleEdit(e.currentTarget.getAttribute("data-id")));
        });
        document.querySelectorAll(".btn-delete").forEach(btn => {
            btn.addEventListener("click", (e) => handleDelete(e.currentTarget.getAttribute("data-id")));
        });
    }

    async function handleEdit(id) {
        try {
            const res = await fetch("/api/software");
            const data = await res.json();
            const sw = data.find(s => s.id == id);
            if(sw) {
                document.getElementById("swId").value = sw.id;
                document.getElementById("swName").value = sw.name || "";
                document.getElementById("swCategory").value = sw.category || sw.cat || "";
                document.getElementById("swBadge").value = sw.badge || "";
                document.getElementById("swRating").value = sw.rating || "";
                document.getElementById("swReviews").value = sw.reviews || "";
                document.getElementById("swPrice").value = sw.price || "";
                document.getElementById("swOriginalPrice").value = sw.originalPrice || "";
                document.getElementById("swIconColor").value = sw.iconColor || "";
                document.getElementById("swIconText").value = sw.iconText || "";
                document.getElementById("swIconUrl").value = sw.iconUrl || "";
                document.getElementById("swVersion").value = sw.version || "";
                document.getElementById("swLicense").value = sw.licenseType || "";
                document.getElementById("swSize").value = sw.fileSize || "";
                document.getElementById("swLang").value = sw.language || "";
                document.getElementById("swDesc").value = sw.description || "";
                document.getElementById("swBullets").value = (sw.overviewBullets || []).join('\n');
                document.getElementById("swReqWin").value = (sw.sysReq && sw.sysReq.windows) ? sw.sysReq.windows.join('\n') : "";
                document.getElementById("swReqMac").value = (sw.sysReq && sw.sysReq.mac) ? sw.sysReq.mac.join('\n') : "";
                
                openModal(true);
            }
        } catch (e) {
            console.error(e);
        }
    }

    async function handleDelete(id) {
        if(confirm("Are you sure you want to delete this software?")) {
            try {
                const res = await fetch(`/api/software/${id}`, { method: "DELETE" });
                if(res.ok) {
                    fetchSoftware();
                } else {
                    showToast("Failed to delete software.", "error");
                }
            } catch (e) {
                console.error(e);
            }
        }
    }

    if (form) {
        // Add or Update Software
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const id = document.getElementById("swId").value;
            
            let finalIconUrl = document.getElementById("swIconUrl").value;
            let finalImageUrls = [];
            
            const iconFile = document.getElementById("swIconFile").files[0];
            const imageFiles = document.getElementById("swImageFiles").files;
            
            if (iconFile || imageFiles.length > 0) {
                const formData = new FormData();
                if (iconFile) formData.append("icon", iconFile);
                for (let i = 0; i < imageFiles.length; i++) {
                    formData.append("images", imageFiles[i]);
                }
                
                try {
                    const uploadRes = await fetch("/api/upload", {
                        method: "POST",
                        body: formData
                    });
                    const uploadData = await uploadRes.json();
                    if (uploadData.success) {
                        if (uploadData.iconUrl) finalIconUrl = uploadData.iconUrl;
                        if (uploadData.imageUrls) finalImageUrls = uploadData.imageUrls;
                    } else {
                        showToast("Media upload failed!", "error");
                        return;
                    }
                } catch (e) {
                    console.error("Upload error", e);
                    showToast("Media upload error!", "error");
                    return;
                }
            }

            const newSoftware = {
                name: document.getElementById("swName").value,
                category: document.getElementById("swCategory").value,
                badge: document.getElementById("swBadge").value,
                rating: parseFloat(document.getElementById("swRating").value) || 0,
                reviews: parseInt(document.getElementById("swReviews").value) || 0,
                price: parseInt(document.getElementById("swPrice").value) || 0,
                originalPrice: parseInt(document.getElementById("swOriginalPrice").value) || 0,
                iconColor: document.getElementById("swIconColor").value,
                iconText: document.getElementById("swIconText").value,
                iconUrl: finalIconUrl,
                imageUrls: finalImageUrls,
                version: document.getElementById("swVersion").value,
                licenseType: document.getElementById("swLicense").value,
                fileSize: document.getElementById("swSize").value,
                language: document.getElementById("swLang").value,
                description: document.getElementById("swDesc").value,
                overviewBullets: document.getElementById("swBullets").value.split('\n').filter(Boolean),
                sysReq: {
                    windows: document.getElementById("swReqWin").value.split('\n').filter(Boolean),
                    mac: document.getElementById("swReqMac").value.split('\n').filter(Boolean)
                }
            };
            
            try {
                const method = id ? "PUT" : "POST";
                const url = id ? `/api/software/${id}` : `/api/software`;
                
                const res = await fetch(url, {
                    method: method,
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(newSoftware)
                });
                
                if(res.ok) {
                    closeModal();
                    fetchSoftware();
                    showToast("Software saved successfully!", "success");
                } else {
                    showToast("Failed to save software.", "error");
                }
            } catch(e) {
                console.error(e);
            }
        });
    }

    // Initial Fetch
    fetchSoftware();
});
