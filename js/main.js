var photo = document.getElementById('photoInput');
var fullName = document.getElementById('fullName');
var phoneNumber = document.getElementById('phoneNumber');
var emailAddress = document.getElementById('emailAddress');
var address = document.getElementById('address');
var group = document.getElementById('group');
var notes = document.getElementById('notes');
var isFavorite = document.getElementById('isFavorite');
var isEmergency = document.getElementById('isEmergency');
var addContactModal = document.getElementById('addContactModal');
var contactList = [];
var isFavoriteValue = 0;
var isEmergencyValue = 0;
var modal = bootstrap.Modal.getOrCreateInstance(addContactModal);

if (localStorage.getItem('contactsArray') != null) {
    contactList = JSON.parse(localStorage.getItem('contactsArray'));
}
displayContact(contactList);

function isFavoriteCheck() {
    if (isFavorite.checked) {
        isFavoriteValue = 1;
    } else {
        isFavoriteValue = 0;
    }
    console.log(isFavoriteValue);
}

function isEmergencyCheck() {
    if (isEmergency.checked) {
        isEmergencyValue = 1;
    } else {
        isEmergencyValue = 0;
    }
    console.log(isEmergencyValue);
}

function addContact() {
    if (!validateForm()) {
        return;
    }
    isFavoriteCheck();
    isEmergencyCheck();

    var contact = {
        id: Date.now(),
        photo: photo.files[0] ? photo.files[0].name : '',
        name: fullName.value,
        phoneNumber: phoneNumber.value,
        emailAddress: emailAddress.value,
        address: address.value,
        group: group.value,
        notes: notes.value,
        isFavorite: isFavoriteValue,
        isEmergency: isEmergencyValue,
    };

    contactList.push(contact);
    localStorage.setItem('contactsArray', JSON.stringify(contactList));
    console.log(contactList);
    clearInputValues();
    displayContact(contactList);
    modal.hide();

    Swal.fire({
        icon: 'success',
        title: 'Added!',
        text: 'Contact has been added successfully.',
        timer: 1800,
        showConfirmButton: false,
    });
}

// ======================== Clear Input Values ==============================
function clearInputValues() {
    photo.value = '';
    photoPreview.innerHTML = '<i class="fas fa-user"></i>';
    fullName.value = null;
    phoneNumber.value = null;
    emailAddress.value = null;
    address.value = null;
    group.value = null;
    notes.value = null;
    isFavorite.checked = false;
    isEmergency.checked = false;

    fullName.classList.remove('is-invalid');
    phoneNumber.classList.remove('is-invalid');
    emailAddress.classList.remove('is-invalid');
}

// ======================== Display Contacts ==============================
function displayContact(arr) {
    var allContactsList = '';
    for (var i = 0; i < arr.length; i++) {
        allContactsList += `   <div class="col-md-6">
                                    <div class="contact-card">
                                        <div class="contact-header">
                                            <div class="contact-avatar bg-danger ${arr[i].isFavorite == 1 ? 'favorite' : ''} ${arr[i].isEmergency == 1 ? 'emergency' : ''}">${getAvatar(arr[i])}</div>
                                            <div class="contact-info">
                                                <h4>${arr[i].name}</h4>
                                            </div>
                                        </div>
                                        <div class="contact-details">
                                            <div class="contact-detail phone">
                                                <i class="fas fa-phone"></i>
                                                <span>${arr[i].phoneNumber}</span>
                                            </div>
                                            <div class="contact-detail email">
                                                <i class="fas fa-envelope"></i>
                                                <span>${arr[i].emailAddress}</span>
                                            </div>
                                            <div class="contact-detail address">
                                                <i class="fas fa-map-marker-alt"></i>
                                                <span>${arr[i].address}</span>
                                            </div>
                                        </div>
                                        <div class="contact-tags">
                                            <span class="tag other">${arr[i].group || 'other'}</span>
                                                ${arr[i].isEmergency == 1 ? '<span class="tag emergency"><i class="fas fa-heart-pulse"></i> Emergency</span>' : ''}

                                        </div>
                                        <div class="contact-actions">
                                            <button  onclick="location.href='tel:${arr[i].phoneNumber}'" class="contact-action call" title="Call">
                          <i class="fas fa-phone"></i>
                        </button>
                                            <button onclick="location.href='mailto:${arr[i].emailAddress}'" class="contact-action email" title="Email">
                          <i class="fas fa-envelope"></i></button>
        <button onclick="toggleFavorite(${arr[i].id})" class="contact-action favorite ${arr[i].isFavorite == 1 ? 'active' : ''}" title="Favorite">
    <i class="${arr[i].isFavorite == 1 ? 'fas' : 'far'} fa-star"></i>
</button>
<button onclick="toggleEmergency(${arr[i].id})" class="contact-action emergency ${arr[i].isEmergency == 1 ? 'active' : ''}" title="Emergency">
    <i class="${arr[i].isEmergency == 1 ? 'fas fa-heart-pulse' : 'far fa-heart'}"></i>
</button>
                                            <button onclick="getContactToUpdate(${arr[i].id})" class="contact-action" title="Edit">
                          <i class="fas fa-edit"></i>
                        </button>
                                            <button onclick="deleteContact(${arr[i].id})" class="contact-action delete" title="Delete">
                          <i class="fas fa-trash"></i>
                        </button>
                                        </div>
                                    </div>
                                </div>`;
    }
    if (arr.length === 0) {
        allContactsList = '<p class="alert alert-danger text-center">No contacts found</p>';
    }

    document.getElementById('rowData').innerHTML = allContactsList;
    document.getElementById('contactsCount').textContent = arr.length;
    changeStatus();
    displaySidebar();
}

// ======================== Delete Contacts ==============================

function deleteContact(id) {
    var index = contactList.findIndex(function(c) {
        return c.id === id;
    });

    Swal.fire({
        title: 'Delete Contact?',
        text: 'Are you sure you want to delete ' +
            contactList[index].name +
            '? This action cannot be undone.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, delete it!',
    }).then(function(result) {
        if (result.isConfirmed) {
            contactList.splice(index, 1);
            localStorage.setItem('contactsArray', JSON.stringify(contactList));
            searchContactByName();
            Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1800, showConfirmButton: false });
        }
    });
}

// ======================== Search Contacts By Name / email / phone ==============================
function searchContactByName() {
    var searchInputValue = document.getElementById('searchInput').value.trim().toLowerCase();
    var searchArray = [];
    for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].name.trim().toLowerCase().includes(searchInputValue)) {
            searchArray.push(contactList[i]);
        } else if (contactList[i].emailAddress.trim().toLowerCase().includes(searchInputValue)) {
            searchArray.push(contactList[i]);
        } else if (contactList[i].phoneNumber.trim().toLowerCase().includes(searchInputValue)) {
            searchArray.push(contactList[i]);
        } else {}
    }
    displayContact(searchArray);
}

// // ======================== Search Contact By Email ==============================
// function searchContactByName() {
//     var searchInputValue = document.getElementById('searchInput').value.trim().toLowerCase();
//     var searchArray = [];
//     for (var i = 0; i < contactList.length; i++) {
//         if (contactList[i].emailAddress.trim().toLowerCase().includes(searchInputValue)) {
//             searchArray.push(contactList[i]);
//         }
//     }
//     displayContact(searchArray);
// }

// // ======================== Search Contact By phone ==============================
// function searchContactByName() {
//     var searchInputValue = document.getElementById('searchInput').value.trim().toLowerCase();
//     var searchArray = [];
//     for (var i = 0; i < contactList.length; i++) {
//         if (contactList[i].phoneNumber.trim().toLowerCase().includes(searchInputValue)) {
//             searchArray.push(contactList[i]);
//         }
//     }
//     displayContact(searchArray);
// }

// ======================== Toggle Favorite / Emergency ==============================
function toggleFavorite(id) {
    var contact = contactList.find(function(c) {
        return c.id === id;
    });
    contact.isFavorite = contact.isFavorite == 1 ? 0 : 1;
    localStorage.setItem('contactsArray', JSON.stringify(contactList));
    searchContactByName();
}

function toggleEmergency(id) {
    var contact = contactList.find(function(c) {
        return c.id === id;
    });
    contact.isEmergency = contact.isEmergency == 1 ? 0 : 1;
    localStorage.setItem('contactsArray', JSON.stringify(contactList));
    searchContactByName();
}

// ======================== Change status ==============================
function changeStatus() {
    var favCount = 0;
    var emergencyCount = 0;

    for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].isFavorite == 1) {
            favCount++;
        }
        if (contactList[i].isEmergency == 1) {
            emergencyCount++;
        }
    }

    document.getElementById('totalContacts').textContent = contactList.length;
    document.getElementById('favoritesCount').textContent = favCount;
    document.getElementById('emergencyCount').textContent = emergencyCount;
}

// ======================== Display Sidebar Lists ==============================
function displaySidebar() {
    var favHtml = '';
    var emergencyHtml = '';

    for (var i = 0; i < contactList.length; i++) {
        var c = contactList[i];

        if (c.isFavorite == 1) {
            favHtml += `
                <div class="sidebar-contact-card">
                    <div class="sidebar-contact-avatar bg-primary">${getAvatar(c)}</div>

                    <div class="sidebar-contact-info">
                        <h5>${c.name}</h5>
                        <p>${c.phoneNumber}</p>
                    </div>
                    <button onclick="location.href='tel:${c.phoneNumber}'" class="sidebar-call-btn favorites-call">
                        <i class="fas fa-phone"></i>
                    </button>
                </div>`;
        }

        if (c.isEmergency == 1) {
            emergencyHtml += `
                <div class="sidebar-contact-card">
                    <div class="sidebar-contact-avatar bg-danger">${getAvatar(c)}</div>
                    <div class="sidebar-contact-info">
                        <h5>${c.name}</h5>
                        <p>${c.phoneNumber}</p>
                    </div>
                    <button onclick="location.href='tel:${c.phoneNumber}'" class="sidebar-call-btn emergency-call">
                        <i class="fas fa-phone"></i>
                    </button>
                </div>`;
        }
    }

    document.getElementById('favoritesList').innerHTML =
        favHtml || '<p class="empty-state">No favorites yet</p>';
    document.getElementById('emergencyList').innerHTML =
        emergencyHtml || '<p class="empty-state">No emergency contacts yet</p>';
}

// ======================== Set Contact Images ==============================

function getAvatar(c) {
    return c.photo ? `<img alt="${c.name}" src="./images/${c.photo}">` : c.name.slice(0, 2);
}

// ======================== Photo Preview ==============================
var photoPreview = document.querySelector('.contact-photo-preview');
photo.addEventListener('change', function() {
    var file = photo.files[0];

    if (file) {
        photoPreview.innerHTML = '<img alt="preview" src="' + URL.createObjectURL(file) + '">';
    } else {
        photoPreview.innerHTML = '<i class="fas fa-user"></i>';
    }
});

function resetPhotoPreview() {
    photoPreview.innerHTML = defaultPreview;
}

// ======================== Reset form when modal closes ==============================
addContactModal.addEventListener('hidden.bs.modal', function() {
    clearInputValues();
    updateIndex = null;
    modalTitle.textContent = 'Add New Contact';
    saveBtn.classList.remove('d-none');
    updateBtn.classList.add('d-none');
});

// ======================== Update Contacts ==============================

var updateIndex = null;
var modalTitle = document.getElementById('addContactModalLabel');
var saveBtn = document.getElementById('saveContactBtn');
var updateBtn = document.getElementById('updateContactBtn');

function getContactToUpdate(id) {
    var contact = contactList.find(function(item) {
        return item.id === id;
    });
    updateIndex = id;

    fullName.value = contact.name;
    phoneNumber.value = contact.phoneNumber;
    emailAddress.value = contact.emailAddress;
    address.value = contact.address;
    group.value = contact.group;
    notes.value = contact.notes;
    isFavorite.checked = contact.isFavorite == 1;
    isEmergency.checked = contact.isEmergency == 1;

    if (contact.photo) {
        photoPreview.innerHTML = '<img alt="preview" src="./images/' + contact.photo + '">';
    }

    modalTitle.textContent = 'Edit Contact';
    saveBtn.classList.add('d-none');
    updateBtn.classList.remove('d-none');

    bootstrap.Modal.getOrCreateInstance(addContactModal).show();
}

function updateContact() {
    if (!validateForm()) {
        return;
    }
    var contact = contactList.find(function(item) {
        return item.id === updateIndex;
    });

    contact.name = fullName.value;
    contact.phoneNumber = phoneNumber.value;
    contact.emailAddress = emailAddress.value;
    contact.address = address.value;
    contact.group = group.value || 'other';
    contact.notes = notes.value;
    contact.isFavorite = isFavorite.checked ? 1 : 0;
    contact.isEmergency = isEmergency.checked ? 1 : 0;

    // الصورة تتغير بس لو اختارت صورة جديدة
    if (photo.files[0]) {
        contact.photo = photo.files[0].name;
    }

    localStorage.setItem('contactsArray', JSON.stringify(contactList));
    searchContactByName();
    bootstrap.Modal.getInstance(addContactModal).hide();

    Swal.fire({
        icon: 'success',
        title: 'Updated!',
        text: 'Contact has been updated successfully.',
        timer: 1800,
        showConfirmButton: false,
    });
}

// ================================ Validation ===================================

function validateName() {
    var isValid = /^[A-Za-z\u0600-\u06FF\s]{3,}$/.test(fullName.value.trim());
    fullName.classList.toggle('is-invalid', !isValid);
    return isValid;
}

function validatePhone() {
    var isValid = /^01[0125][0-9]{8}$/.test(phoneNumber.value.trim());
    phoneNumber.classList.toggle('is-invalid', !isValid);
    return isValid;
}

function validateEmail() {
    var email = emailAddress.value.trim();
    var isValid = email === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    emailAddress.classList.toggle('is-invalid', !isValid);
    return isValid;
}

function validateForm() {
    var results = [validateName(), validatePhone(), validateEmail()];
    return results.every(Boolean);
}
