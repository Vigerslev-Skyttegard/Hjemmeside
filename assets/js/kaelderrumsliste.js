/* Midlertidig formular til indberetning af kælderrum for hver ejerlejlighed */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("kaelderliste-form");
  if (!form) return;

  const RECIPIENT = "bestyrelsen@skyttegaardvej.dk";
  const SUBJECT = "Kælderrumsliste";

  const APARTMENT_ADDRESSES = [
    "Vigerslevvej 148, st.tv",
    "Vigerslevvej 148, st.mf",
    "Vigerslevvej 148, st.th",
    "Vigerslevvej 148, 1.tv",
    "Vigerslevvej 148, 1.mf",
    "Vigerslevvej 148, 1.th",
    "Vigerslevvej 148, 2.tv",
    "Vigerslevvej 148, 2.mf",
    "Vigerslevvej 148, 2.th",
    "Vigerslevvej 146, st.tv",
    "Vigerslevvej 146, st.th",
    "Vigerslevvej 146, 1.tv",
    "Vigerslevvej 146, 1.th",
    "Vigerslevvej 146, 2.tv",
    "Vigerslevvej 146, 2.th",
    "Vigerslevvej 144, st.tv",
    "Vigerslevvej 144, st.mf",
    "Vigerslevvej 144, st.th",
    "Vigerslevvej 144, 1.tv",
    "Vigerslevvej 144, 1.mf",
    "Vigerslevvej 144, 1.th",
    "Vigerslevvej 144, 2.tv",
    "Vigerslevvej 144, 2.mf",
    "Vigerslevvej 144, 2.th",
    "Skyttegårdvej 11, st.tv",
    "Skyttegårdvej 11, st.mf",
    "Skyttegårdvej 11, st.th",
    "Skyttegårdvej 11, 1.tv",
    "Skyttegårdvej 11, 1.mf",
    "Skyttegårdvej 11, 1.th",
    "Skyttegårdvej 11, 2.tv",
    "Skyttegårdvej 11, 2.mf",
    "Skyttegårdvej 11, 2.th",
    "Skyttegårdvej 9, st.tv",
    "Skyttegårdvej 9, st.th",
    "Skyttegårdvej 9, 1.tv",
    "Skyttegårdvej 9, 1.th",
    "Skyttegårdvej 9, 2.tv",
    "Skyttegårdvej 9, 2.th",
    "Skyttegårdvej 7, st.tv",
    "Skyttegårdvej 7, st.mf",
    "Skyttegårdvej 7, st.th",
    "Skyttegårdvej 7, 1.tv",
    "Skyttegårdvej 7, 1.mf",
    "Skyttegårdvej 7, 1.th",
    "Skyttegårdvej 7, 2.tv",
    "Skyttegårdvej 7, 2.mf",
    "Skyttegårdvej 7, 2.th",
    "Skyttegårdvej 5, st.tv",
    "Skyttegårdvej 5, st.mf",
    "Skyttegårdvej 5, st.th",
    "Skyttegårdvej 5, 1.tv",
    "Skyttegårdvej 5, 1.mf",
    "Skyttegårdvej 5, 1.th",
    "Skyttegårdvej 5, 2.tv",
    "Skyttegårdvej 5, 2.mf",
    "Skyttegårdvej 5, 2.th",
    "Skyttegårdvej 3, st.tv",
    "Skyttegårdvej 3, st.th",
    "Skyttegårdvej 3, 1.tv",
    "Skyttegårdvej 3, 1.th",
    "Skyttegårdvej 3, 2.tv",
    "Skyttegårdvej 3, 2.th",
    "Skyttegårdvej 1, st.tv",
    "Skyttegårdvej 1, st.th",
    "Skyttegårdvej 1, 1.tv",
    "Skyttegårdvej 1, 1.th",
    "Skyttegårdvej 1, 2.tv",
    "Skyttegårdvej 1, 2.th"
  ];

  const DEPOT_ROOM_NUMBERS = [
    4, 5, 6, 7, 8, 9, 10, 11,
    14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44,
    47, 48, 49, 50, 51, 52, 53, 54,
    60, 61, 62, 63, 64, 65, 66, 67,
    70, 71, 72, 73, 74, 75, 76, 77,
    82, 83, 84, 85, 86, 87, 88, 89
  ];

  const addressSelect = document.getElementById("kaelderliste-address");
  const roomSelect = document.getElementById("kaelderliste-room");
  const roomStep = document.getElementById("kaelderliste-room-step");
  const roomHint = document.getElementById("kaelderliste-room-hint");
  const previewBox = document.getElementById("kaelderliste-preview");
  const previewSubject = document.getElementById("kaelderliste-preview-subject");
  const previewBody = document.getElementById("kaelderliste-preview-body");
  const confirmCheckbox = document.getElementById("kaelderliste-confirm");
  const confirmLabel = document.getElementById("kaelderliste-confirm-label");
  const errorBox = document.getElementById("kaelderliste-error");
  const submitButton = document.getElementById("kaelderliste-submit");
  const statusContainer = document.getElementById("kaelderliste-status");

  if (
    !addressSelect ||
    !roomSelect ||
    !roomStep ||
    !roomHint ||
    !previewBox ||
    !previewSubject ||
    !previewBody ||
    !confirmCheckbox ||
    !confirmLabel ||
    !errorBox ||
    !submitButton
  ) {
    return;
  }

  function populateAddresses() {
    const fragment = document.createDocumentFragment();
    APARTMENT_ADDRESSES.forEach((address) => {
      const option = document.createElement("option");
      option.value = address;
      option.textContent = address;
      fragment.appendChild(option);
    });
    addressSelect.appendChild(fragment);
  }

  function populateRooms(hasAddress) {
    const previousValue = roomSelect.value;
    roomSelect.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = hasAddress
      ? "Vælg dit kælderrums nr. …"
      : "Vælg først din adresse …";
    roomSelect.appendChild(placeholder);

    if (!hasAddress) {
      roomSelect.disabled = true;
      roomStep.classList.add("is-locked");
      roomHint.textContent = "Du skal vælge din adresse først, før du kan vælge kælderrumsnummer.";
      return;
    }

    const fragment = document.createDocumentFragment();
    DEPOT_ROOM_NUMBERS.forEach((roomNumber) => {
      const option = document.createElement("option");
      option.value = String(roomNumber);
      option.textContent = `Kælderrum nr. ${roomNumber}`;
      fragment.appendChild(option);
    });
    roomSelect.appendChild(fragment);
    roomSelect.disabled = false;
    roomStep.classList.remove("is-locked");
    roomHint.textContent = "Vælg nummeret på det kælderrum, der hører til den valgte lejlighed.";

    if (previousValue && DEPOT_ROOM_NUMBERS.includes(Number(previousValue))) {
      roomSelect.value = previousValue;
    }
  }

  function formatSubmissionLine(roomNumber, address) {
    return `kælderrum ${roomNumber} - ${address}`;
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function hideStatus() {
    if (!statusContainer) return;
    statusContainer.classList.remove("is-visible");
    statusContainer.replaceChildren();
  }

  function updateConfirmationLabel(roomNumber, address) {
    confirmLabel.replaceChildren(
      document.createTextNode("Jeg bekræfter, at jeg har valgt rigtigt: "),
      createStrongText(`Kælderrum ${roomNumber}`),
      document.createTextNode(" tilhører "),
      createStrongText(address),
      document.createTextNode(".")
    );
  }

  function createStrongText(text) {
    const strong = document.createElement("strong");
    strong.textContent = text;
    return strong;
  }

  function syncFormState({ resetConfirmation = false } = {}) {
    const address = addressSelect.value.trim();
    const room = roomSelect.value.trim();
    const hasBoth = Boolean(address && room);

    clearError();

    if (resetConfirmation) {
      confirmCheckbox.checked = false;
      hideStatus();
    }

    if (!hasBoth) {
      previewBox.hidden = true;
      confirmCheckbox.checked = false;
      confirmCheckbox.disabled = true;
      return;
    }

    const line = formatSubmissionLine(room, address);
    previewSubject.textContent = SUBJECT;
    previewBody.textContent = line;
    updateConfirmationLabel(room, address);

    previewBox.hidden = false;
    confirmCheckbox.disabled = false;
  }

  addressSelect.addEventListener("change", () => {
    const hasAddress = Boolean(addressSelect.value.trim());
    populateRooms(hasAddress);
    syncFormState({ resetConfirmation: true });
  });

  roomSelect.addEventListener("change", () => {
    syncFormState({ resetConfirmation: true });
  });

  confirmCheckbox.addEventListener("change", () => {
    clearError();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError();

    const address = addressSelect.value.trim();
    const room = roomSelect.value.trim();

    if (!address) {
      showError("Vælg venligst din adresse først.");
      addressSelect.focus();
      return;
    }

    if (!room) {
      showError("Vælg venligst hvilket kælderrum du har.");
      roomSelect.focus();
      return;
    }

    if (!confirmCheckbox.checked) {
      showError("Bekræft venligst i afkrydsningsfeltet, at du har valgt den rigtige adresse og det rigtige kælderrum.");
      confirmCheckbox.focus();
      return;
    }

    const formattedLine = formatSubmissionLine(room, address);
    const mailtoUrl = `mailto:${RECIPIENT}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(formattedLine)}`;
    window.location.href = mailtoUrl;

    if (!statusContainer) return;

    const heading = document.createElement("h4");
    const headingIcon = document.createElement("span");
    headingIcon.className = "icon solid fa-check-circle";
    heading.append(headingIcon, document.createTextNode(" E-mail klargjort"));

    const paragraph = document.createElement("p");
    paragraph.append(
      document.createTextNode("Dit e-mailprogram burde nu åbne automatisk med emnet "),
      createStrongText(SUBJECT),
      document.createTextNode(" og teksten "),
      createStrongText(formattedLine),
      document.createTextNode(` til ${RECIPIENT}. Hvis dit e-mailprogram ikke vil sende, kan du kopiere teksten og sende direkte fra din egen webmail.`)
    );

    const actions = document.createElement("div");
    actions.className = "status-actions";

    const reopenLink = document.createElement("a");
    reopenLink.href = mailtoUrl;
    reopenLink.className = "button primary small icon solid fa-envelope";
    reopenLink.textContent = "Åbn e-mail igen";

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "button small icon solid fa-copy";
    copyButton.textContent = "Kopier teksten";
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(formattedLine);
        copyButton.textContent = "Kopieret!";
      } catch (_error) {
        copyButton.textContent = "Kunne ikke kopiere";
      }
    });

    const copyEmailButton = document.createElement("button");
    copyEmailButton.type = "button";
    copyEmailButton.className = "button small icon solid fa-at";
    copyEmailButton.textContent = "Kopier modtager";
    copyEmailButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(RECIPIENT);
        copyEmailButton.textContent = "Adresse kopieret!";
      } catch (_error) {
        copyEmailButton.textContent = "Kunne ikke kopiere";
      }
    });

    actions.append(reopenLink, copyButton, copyEmailButton);
    statusContainer.replaceChildren(heading, paragraph, actions);
    statusContainer.classList.add("is-visible");
  });

  populateAddresses();
  populateRooms(false);
  syncFormState({ resetConfirmation: true });
});
