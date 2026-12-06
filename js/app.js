(function () {
  const STORAGE_KEY = "desafio_gym_app_v1";
  const ROUTINES_MAP_KEY = "desafio_gym_routines_by_user_v1";
  const CUSTOM_EX_KEY = "desafio_gym_custom_ex_v1";
  const USERS_KEY = "desafio_gym_users_v1";
  const SESSION_KEY = "desafio_gym_session_v1";
  const SETTINGS_KEY = "desafio_gym_settings_v1";
  const SETTINGS_DOC_ID = "__app_settings__";
  const DEFAULT_MP_LINK = "https://mpago.la/1BR2mpG";
  const DISMISSED_NOTIF_KEY = "desafio_gym_dismissed_notif_v1";
  const LAST_PUSHED_NOTIF_KEY = "desafio_gym_last_pushed_notif_v1";
  const ADMIN_SECTION_KEY = "desafio_gym_admin_section_v1";
  const PROFE_SECTION_KEY = "desafio_gym_profe_section_v1";
  const PROFE_EDITING_KEY = "desafio_gym_profe_editing_v1";
  const ACTIVE_DAY_KEY = "desafio_gym_active_day_v1";

  // Supabase Cloud (tablas exclusivas desafio_gym_* para no interferir con otras apps)
  const SUPABASE_URL = "https://ultasamozpifbjdqlyvm.supabase.co";
  const SUPABASE_KEY = "sb_publishable_cDgHMxpEoJBOoYrtedfPPA_GlqjYHq5";
  const SB_TABLES = {
    users: "desafio_gym_users",
    routines: "desafio_gym_routines",
    customExercises: "desafio_gym_custom_exercises"
  };

  function sbHeaders(extra) {
    return Object.assign(
      {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json"
      },
      extra || {}
    );
  }

  async function sbGet(table, query) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${query || ""}`, {
        headers: sbHeaders()
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async function sbUpsert(table, rows, onConflict) {
    try {
      const qs = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : "";
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${qs}`, {
        method: "POST",
        headers: sbHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify(rows)
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function sbPatch(table, filterQuery, payload) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filterQuery}`, {
        method: "PATCH",
        headers: sbHeaders({ Prefer: "return=minimal" }),
        body: JSON.stringify(payload)
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function sbDelete(table, filterQuery) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filterQuery}`, {
        method: "DELETE",
        headers: sbHeaders({ Prefer: "return=minimal" })
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function sbRpc(fnName, params) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
        method: "POST",
        headers: sbHeaders(),
        body: JSON.stringify(params || {})
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  function userToDb(u) {
    return {
      username: u.username,
      password: u.password,
      role: u.role,
      full_name: u.fullName || "",
      dni: u.dni || "",
      phone: u.phone || "",
      goal: u.goal || ""
    };
  }

  function dbToUser(r) {
    return {
      username: r.username,
      password: r.password,
      role: r.role,
      fullName: r.full_name || r.username,
      dni: r.dni || "",
      phone: r.phone || "",
      goal: r.goal || ""
    };
  }

  function customExToDb(ex) {
    return {
      id: ex.id,
      name: ex.name,
      muscle: ex.muscle,
      video_url: ex.videoUrl || "",
      tips: ex.tips || "",
      default_sets: ex.defaultSets || "3",
      default_reps: ex.defaultReps || "10-12",
      default_rest: ex.defaultRest || "60s"
    };
  }

  function dbToCustomEx(r) {
    return {
      id: r.id,
      name: r.name,
      muscle: r.muscle,
      videoUrl: r.video_url || "",
      tips: r.tips || "",
      defaultSets: r.default_sets || "3",
      defaultReps: r.default_reps || "10-12",
      defaultRest: r.default_rest || "60s"
    };
  }

  const DEFAULT_USERS = [
    { username: "quinta", password: "cascarilla", role: "admin", fullName: "Administrador Desafío", dni: "" },
    { username: "30111222", password: "30111222", role: "profe", fullName: "Staff Desafío", dni: "30111222", phone: "", goal: "" },
    { username: "40111222", password: "40111222", role: "alumno", fullName: "Lucas Fernández", dni: "40111222", phone: "", goal: "Hipertrofia & Masa Muscular" }
  ];

  const MUSCLE_BADGE = {
    "Pecho": "badge-cyan",
    "Espalda": "badge-lime",
    "Piernas": "badge-magenta",
    "Hombros": "badge-cyan",
    "Brazos": "badge-lime",
    "Core / Cardio": "badge-magenta"
  };

  function createDefaultRoutine() {
    return {
      studentName: "Lucas Fernández",
      studentPhone: "",
      goal: "Hipertrofia & Masa Muscular",
      coachName: "Staff Desafío",
      days: [
        {
          id: "day-1",
          label: "Día 1 de la semana · Empuje (Pecho / Hombros / Tríceps)",
          items: [
            makeRoutineItem("pecho-press-banca", "4", "8-10", "90s", "Controlar la bajada en 2 segundos"),
            makeRoutineItem("pecho-press-inclinado", "3", "10-12", "75s", ""),
            makeRoutineItem("hombros-vuelos-laterales", "4", "12-15", "60s", "Sin balanceo"),
            makeRoutineItem("brazos-triceps-polea", "3", "12-15", "60s", "")
          ]
        },
        {
          id: "day-2",
          label: "Día 2 de la semana · Tracción (Espalda / Bíceps / Core)",
          items: [
            makeRoutineItem("espalda-jalon-pecho", "4", "10-12", "75s", "Pecho bien arriba"),
            makeRoutineItem("espalda-remo-polea", "4", "10-12", "75s", ""),
            makeRoutineItem("brazos-curl-biceps", "3", "10-12", "60s", ""),
            makeRoutineItem("core-plancha", "3", "40 seg", "45s", "")
          ]
        },
        {
          id: "day-3",
          label: "Día 3 de la semana · Piernas Completas & Cardio",
          items: [
            makeRoutineItem("piernas-sentadilla", "4", "8-10", "120s", "Priorizar buena profundidad"),
            makeRoutineItem("piernas-prensa", "4", "10-12", "90s", ""),
            makeRoutineItem("piernas-peso-muerto-rumano", "3", "10-12", "90s", ""),
            makeRoutineItem("core-cinta-hiit", "1", "15 min", "-", "Ritmo moderado post pesas")
          ]
        }
      ]
    };
  }

  function makeRoutineItem(exerciseId, sets, reps, rest, note) {
    return {
      uid: "item-" + Math.random().toString(36).slice(2, 9),
      exerciseId,
      sets: sets || "3",
      reps: reps || "10-12",
      rest: rest || "60s",
      note: note || "",
      done: false
    };
  }

  // Estado global
  let users = loadUsers();
  let session = loadSession();
  let selectedAuthRole = "profe";
  let authMode = "login"; // "login" | "register"

  function loadAppSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            cuotaAlertEnabled: parsed.cuotaAlertEnabled !== false,
            mpLink: parsed.mpLink || DEFAULT_MP_LINK,
            hiddenExercises: Array.isArray(parsed.hiddenExercises) ? parsed.hiddenExercises : [],
            activeNotification: parsed.activeNotification || null,
            presentStudents: Array.isArray(parsed.presentStudents) ? parsed.presentStudents : [],
            dailyStats: parsed.dailyStats && typeof parsed.dailyStats === "object" ? parsed.dailyStats : {}
          };
        }
      }
    } catch {
      // fallback
    }
    return {
      cuotaAlertEnabled: true,
      mpLink: DEFAULT_MP_LINK,
      hiddenExercises: [],
      activeNotification: null,
      presentStudents: [],
      dailyStats: {}
    };
  }

  let appSettings = loadAppSettings();

  function buildAllExercises() {
    const hiddenSet = new Set(Array.isArray(appSettings.hiddenExercises) ? appSettings.hiddenExercises : []);
    const customMap = new Map(customExercises.map((e) => [e.id, e]));
    const merged = window.DEFAULT_EXERCISES.map((d) => customMap.get(d.id) || d);
    const defaultIds = new Set(window.DEFAULT_EXERCISES.map((d) => d.id));
    customExercises.forEach((c) => {
      if (!defaultIds.has(c.id)) merged.push(c);
    });
    return merged.filter((e) => !hiddenSet.has(e.id));
  }

  let customExercises = loadCustomExercises();
  let allExercises = buildAllExercises();
  let routinesByStudent = loadRoutinesMap();
  let selectedStudentUsername = localStorage.getItem(PROFE_EDITING_KEY) || getFirstStudentUsername();
  let routine = loadInitialRoutine();
  let activeRole = session ? session.role : detectInitialRole();
  let activeDayIndex = Number(localStorage.getItem(ACTIVE_DAY_KEY)) || 0;
  let activeMuscleFilter = "Todos";
  let searchQuery = "";
  let adminStudentSearch = "";
  let profeStudentSearch = "";
  let profeAhoraSearch = "";
  let expandedPresentUsername = "";
  let expandedPresentDayIdx = 0;
  let profeHasSelectedStudent = Boolean(localStorage.getItem(PROFE_EDITING_KEY));
  let activeProfeSection = localStorage.getItem(PROFE_SECTION_KEY) || "alumnos";
  let pickExMuscle = "Todos";
  let pickExQuery = "";
  let editingExerciseId = null;
  let activeAdminSection = localStorage.getItem(ADMIN_SECTION_KEY) || "alumnos";
  if (activeAdminSection === "estadisticas") activeAdminSection = "cuotas";
  let activeAcTab = "resumen";
  let adminAcSearch = "";
  let expandedAdminStudent = "";
  let selectedCuotasMonth = getCurrentMonthKey();
  let selectedStatsDate = getTodayDateKey();

  function saveAppSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
  }

  function getCurrentMonthKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  function getTodayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function deleteUserAccount(username, role) {
    const target = users.find((u) => u.username === username && u.role === role);
    if (!target) return;
    const labelRole = role === "profe" ? "profesor" : "alumno";
    const ok = window.confirm(`¿Seguro que querés quitar al ${labelRole} "${target.fullName || target.username}" (DNI ${target.username})?`);
    if (!ok) return;

    users = users.filter((u) => !(u.username === username && u.role === role));
    saveUsers();
    sbRpc("desafio_gym_delete_user", { p_username: username }).then((okRpc) => {
      if (okRpc === null) {
        sbDelete(SB_TABLES.users, `username=eq.${encodeURIComponent(username)}`);
      }
    });

    if (role === "alumno") {
      delete routinesByStudent[username];
      saveRoutinesMap();
      sbDelete(SB_TABLES.routines, `student_username=eq.${encodeURIComponent(username)}`);
      if (selectedStudentUsername === username) {
        profeHasSelectedStudent = false;
        localStorage.removeItem(PROFE_EDITING_KEY);
        selectedStudentUsername = getFirstStudentUsername();
        if (routinesByStudent[selectedStudentUsername]) {
          routine = routinesByStudent[selectedStudentUsername];
        } else {
          routine = createDefaultRoutine();
        }
        activeDayIndex = 0;
      }
    }

    renderAll();
    showToast(`${role === "profe" ? "Profesor" : "Alumno"} eliminado correctamente`);
  }

  function resetUserPasswordToDni(username, role) {
    const target = users.find((u) => u.username === username && u.role === role);
    if (!target) return;
    const defaultDni = (target.dni || target.username || "").replace(/\D/g, "") || target.username;
    const labelRole = role === "profe" ? "profesor" : "alumno";
    const ok = window.confirm(
      `¿Resetear la contraseña del ${labelRole} "${target.fullName || target.username}" a su DNI (${defaultDni})?`
    );
    if (!ok) return;

    target.password = defaultDni;
    saveUsers();
    sbRpc("desafio_gym_reset_password", { p_username: target.username, p_default_dni: defaultDni }).then((okRpc) => {
      if (okRpc === null) {
        sbPatch(SB_TABLES.users, `username=eq.${encodeURIComponent(target.username)}`, { password: defaultDni });
      }
    });
    renderAll();
    showToast(`Clave de ${target.fullName || target.username} reseteada a su DNI`);
  }

  function formatMonthLabel(monthKey) {
    if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || "";
    const [year, m] = monthKey.split("-");
    const months = [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];
    const idx = Number(m) - 1;
    return `${months[idx] || m} ${year}`;
  }

  function formatShortDate(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return "";
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  }

  function getStudentPaymentHistory(username) {
    if (!username) return [];
    const r =
      session && session.role === "alumno" && session.username === username
        ? routine
        : routinesByStudent[username];
    if (!r) return [];
    const list = Array.isArray(r.paymentHistory) ? [...r.paymentHistory] : [];
    if (r.paidMonth && !list.some((item) => item.month === r.paidMonth)) {
      list.push({ month: r.paidMonth, paidAt: "" });
    }
    return list.sort((a, b) => (b.month || "").localeCompare(a.month || ""));
  }

  function isStudentPaidCurrentMonth(username) {
    if (!username) return false;
    const monthKey = getCurrentMonthKey();
    if (session && session.role === "alumno" && session.username === username) {
      return routine && routine.paidMonth === monthKey;
    }
    const r = routinesByStudent[username];
    return Boolean(r && r.paidMonth === monthKey);
  }

  function setStudentPaidForMonth(username, monthKey, isPaid) {
    if (!username || !monthKey) return;
    const student = users.find((u) => u.username === username && u.role === "alumno");
    let targetRoutine = routinesByStudent[username];
    if (!targetRoutine) {
      targetRoutine = createDefaultRoutine();
      if (student) {
        targetRoutine.studentName = student.fullName || student.username;
        targetRoutine.studentPhone = student.phone || "";
        targetRoutine.goal = student.goal || targetRoutine.goal;
      }
    }
    const currentMonthKey = getCurrentMonthKey();
    const history = Array.isArray(targetRoutine.paymentHistory)
      ? targetRoutine.paymentHistory.filter((item) => item && item.month !== monthKey)
      : [];
    if (isPaid) {
      history.unshift({ month: monthKey, paidAt: new Date().toISOString() });
    }
    history.sort((a, b) => (b.month || "").localeCompare(a.month || ""));
    targetRoutine.paymentHistory = history;

    if (monthKey === currentMonthKey) {
      targetRoutine.paidMonth = isPaid ? monthKey : "";
    }

    routinesByStudent[username] = targetRoutine;
    if (session && session.role === "alumno" && session.username === username) {
      routine.paidMonth = targetRoutine.paidMonth;
      routine.paymentHistory = targetRoutine.paymentHistory;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(routine));
    } else if (selectedStudentUsername === username && routine) {
      routine.paidMonth = targetRoutine.paidMonth;
      routine.paymentHistory = targetRoutine.paymentHistory;
    }
    saveRoutinesMap();
    sbUpsert(
      SB_TABLES.routines,
      [
        {
          student_username: username,
          routine_data: targetRoutine,
          updated_at: new Date().toISOString()
        }
      ],
      "student_username"
    );
  }

  function setStudentPaidCurrentMonth(username, isPaid) {
    setStudentPaidForMonth(username, getCurrentMonthKey(), isPaid);
  }

  // Temporizador de descanso
  let timerSeconds = 60;
  let timerInterval = null;

  // DOM refs (Auth & Shell)
  const authScreen = document.getElementById("auth-screen");
  const appShell = document.getElementById("app-shell");
  const authStepRole = document.getElementById("auth-step-role");
  const authStepForm = document.getElementById("auth-step-form");
  const authRolePill = document.getElementById("auth-role-pill");
  const authUsername = document.getElementById("auth-username");
  const authPassword = document.getElementById("auth-password");
  const authError = document.getElementById("auth-error");
  const btnAuthSubmit = document.getElementById("btn-auth-submit");
  const headerUserLabel = document.getElementById("header-user-label");
  const headerRoleBadge = document.getElementById("header-role-badge");

  const viewAdmin = document.getElementById("view-admin");
  const viewProfe = document.getElementById("view-profe");
  const viewAlumno = document.getElementById("view-alumno");
  const adminProfesList = document.getElementById("admin-profes-list");
  const adminStudentsList = document.getElementById("admin-students-list");

  const inputStudentName = document.getElementById("input-student-name");
  const inputStudentPhone = document.getElementById("input-student-phone");
  const inputGoal = document.getElementById("input-goal");
  const inputCoachName = document.getElementById("input-coach-name");
  const inputInitialWeight = document.getElementById("input-initial-weight");
  const inputCurrentWeight = document.getElementById("input-current-weight");
  const inputTargetWeight = document.getElementById("input-target-weight");
  const inputDayLabel = document.getElementById("input-day-label");
  const inputSearchEx = document.getElementById("input-search-ex");

  const statExercisesCount = document.getElementById("stat-exercises-count");
  const statDaysCount = document.getElementById("stat-days-count");
  const libraryList = document.getElementById("library-list");
  const builderList = document.getElementById("builder-list");
  const profeDayTabs = document.getElementById("profe-day-tabs");
  const studentDayTabs = document.getElementById("student-day-tabs");
  const studentWorkoutList = document.getElementById("student-workout-list");
  const studentsListEl = document.getElementById("students-list");

  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Asegurar que exista la cuenta de administrador quinta
        if (!parsed.some((u) => u.role === "admin" && u.username === "quinta")) {
          parsed.unshift(DEFAULT_USERS[0]);
          localStorage.setItem(USERS_KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch {
      // fallback
    }
    localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
    return [...DEFAULT_USERS];
  }

  function saveUsers() {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(user) {
    session = { username: user.username, role: user.role, fullName: user.fullName };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    session = null;
    localStorage.removeItem(SESSION_KEY);
  }

  function loadRoutinesMap() {
    try {
      const raw = localStorage.getItem(ROUTINES_MAP_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      // fallback
    }
    return {};
  }

  function saveRoutinesMap() {
    try {
      localStorage.setItem(ROUTINES_MAP_KEY, JSON.stringify(routinesByStudent));
    } catch {
      // ignore
    }
  }

  function getFirstStudentUsername() {
    const first = users.find((u) => u.role === "alumno");
    return first ? first.username : "alumno";
  }

  function loadCustomExercises() {
    try {
      const raw = localStorage.getItem(CUSTOM_EX_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCustomExercises() {
    localStorage.setItem(CUSTOM_EX_KEY, JSON.stringify(customExercises));
    allExercises = buildAllExercises();
  }

  function loadInitialRoutine() {
    // Si viene compartida por URL hash (#rutina=...)
    if (window.location.hash.startsWith("#rutina=")) {
      try {
        const encoded = window.location.hash.slice(8);
        const json = decodeURIComponent(escape(atob(encoded)));
        const parsed = JSON.parse(json);
        if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.warn("No se pudo leer la rutina de la URL:", e);
      }
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return createDefaultRoutine();
  }

  function detectInitialRole() {
    return window.location.hash.startsWith("#rutina=") ? "alumno" : "profe";
  }

  let routineSyncTimer = null;

  function pushRoutineToSupabase(studentUsername, routineObj) {
    if (!studentUsername || !routineObj) return;
    clearTimeout(routineSyncTimer);
    routineSyncTimer = setTimeout(() => {
      sbUpsert(
        SB_TABLES.routines,
        [
          {
            student_username: studentUsername,
            routine_data: routineObj,
            updated_at: new Date().toISOString()
          }
        ],
        "student_username"
      );
    }, 350);
  }

  async function syncUsersFromSupabase() {
    let rows = await sbRpc("desafio_gym_get_users_public", {});
    if (!Array.isArray(rows)) {
      rows = await sbGet(SB_TABLES.users, "?select=*");
    }
    if (!Array.isArray(rows)) return false;
    if (rows.length === 0) {
      await sbUpsert(SB_TABLES.users, users.map(userToDb), "username");
      return true;
    }
    const mapped = rows.map(dbToUser);
    if (!mapped.some((u) => u.role === "admin" && u.username === "quinta")) {
      mapped.unshift(DEFAULT_USERS[0]);
      sbUpsert(SB_TABLES.users, [userToDb(DEFAULT_USERS[0])], "username");
    }
    users = mapped;
    saveUsers();
    if (!users.some((u) => u.username === selectedStudentUsername && u.role === "alumno")) {
      selectedStudentUsername = getFirstStudentUsername();
    }
    return true;
  }

  async function syncRoutinesFromSupabase() {
    const rows = await sbGet(SB_TABLES.routines, "?select=*");
    if (!Array.isArray(rows)) return false;
    rows.forEach((r) => {
      if (r.student_username === SETTINGS_DOC_ID && r.routine_data && typeof r.routine_data === "object") {
        appSettings = {
          cuotaAlertEnabled: r.routine_data.cuotaAlertEnabled !== false,
          mpLink: r.routine_data.mpLink || DEFAULT_MP_LINK,
          hiddenExercises: Array.isArray(r.routine_data.hiddenExercises) ? r.routine_data.hiddenExercises : [],
          activeNotification: r.routine_data.activeNotification || null,
          presentStudents: Array.isArray(r.routine_data.presentStudents) ? r.routine_data.presentStudents : [],
          dailyStats:
            r.routine_data.dailyStats && typeof r.routine_data.dailyStats === "object" ? r.routine_data.dailyStats : {}
        };
        saveAppSettings();
        allExercises = buildAllExercises();
      } else if (r.student_username && r.routine_data && Array.isArray(r.routine_data.days)) {
        routinesByStudent[r.student_username] = r.routine_data;
      }
    });
    saveRoutinesMap();
    if (!window.location.hash.startsWith("#rutina=")) {
      const targetUser = session && session.role === "alumno" ? session.username : selectedStudentUsername;
      if (targetUser && routinesByStudent[targetUser]) {
        routine = routinesByStudent[targetUser];
      }
    }
    return true;
  }

  async function syncCustomExFromSupabase() {
    const rows = await sbGet(SB_TABLES.customExercises, "?select=*");
    if (!Array.isArray(rows)) return false;
    if (rows.length > 0) {
      customExercises = rows.map(dbToCustomEx);
      saveCustomExercises();
    }
    return true;
  }

  async function syncAllFromSupabase() {
    const [uOk, rOk, eOk] = await Promise.all([
      syncUsersFromSupabase(),
      syncRoutinesFromSupabase(),
      syncCustomExFromSupabase()
    ]);
    renderNotifications();
    if ((uOk || rOk || eOk) && session) {
      renderAll();
    }
  }

  function saveRoutine() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(routine));
      const targetUser = session && session.role === "alumno" ? session.username : selectedStudentUsername;
      if (targetUser) {
        routinesByStudent[targetUser] = routine;
        saveRoutinesMap();
        pushRoutineToSupabase(targetUser, routine);
      }
    } catch {
      // ignore storage quota errors
    }
  }

  function getExerciseById(id) {
    return allExercises.find((e) => e.id === id) || {
      id,
      name: "Ejercicio personalizado",
      muscle: "Pecho",
      videoUrl: "",
      tips: "Consultá la técnica con tu profe de Desafío Gimnasio."
    };
  }

  function showToast(msg) {
    const toast = document.getElementById("app-toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function setRole(role) {
    activeRole = role;
    viewAdmin.classList.toggle("active", role === "admin");
    viewProfe.classList.toggle("active", role === "profe");
    viewAlumno.classList.toggle("active", role === "alumno");
    const appFooter = document.getElementById("app-footer");
    if (appFooter) {
      appFooter.style.display = role === "alumno" ? "" : "none";
    }
    const userMenuBtn = document.getElementById("btn-user-menu");
    const userDrawer = document.getElementById("user-nav-drawer");
    const drawerDivider = document.getElementById("nav-drawer-divider");
    document.querySelectorAll("[data-role-menu]").forEach((el) => {
      el.style.display = el.dataset.roleMenu === role ? "" : "none";
    });
    if (drawerDivider) {
      drawerDivider.style.display = role === "alumno" ? "none" : "";
    }
    if (userMenuBtn) {
      userMenuBtn.classList.remove("open");
      userMenuBtn.setAttribute("aria-expanded", "false");
    }
    if (userDrawer) {
      userDrawer.classList.remove("open");
    }
    renderAll();
  }

  function enterAppWithSession(user) {
    authScreen.classList.remove("active");
    appShell.style.display = "flex";
    headerUserLabel.textContent =
      user.role === "alumno"
        ? `¡Hola, ${user.fullName || user.username}!`
        : user.fullName || user.username;
    const badgeMap = {
      admin: { text: "ADMINISTRADOR", cls: "badge-magenta" },
      profe: { text: "ENTRENADOR", cls: "badge-cyan" },
      alumno: { text: "ALUMNO", cls: "badge-lime" }
    };
    const b = badgeMap[user.role] || badgeMap.alumno;
    headerRoleBadge.textContent = b.text;
    headerRoleBadge.className = `badge ${b.cls}`;

    if (user.role === "profe") {
      activeProfeSection = localStorage.getItem(PROFE_SECTION_KEY) || "alumnos";
      const savedEditing = localStorage.getItem(PROFE_EDITING_KEY);
      profeHasSelectedStudent = Boolean(savedEditing && users.some((u) => u.username === savedEditing && u.role === "alumno"));
      if (profeHasSelectedStudent) {
        selectedStudentUsername = savedEditing;
      }
      selectStudentForBuilder(selectedStudentUsername, true);
      routine.coachName = user.fullName || routine.coachName;
    } else if (user.role === "alumno" && !window.location.hash.startsWith("#rutina=")) {
      if (routinesByStudent[user.username]) {
        routine = routinesByStudent[user.username];
      } else {
        routine = createDefaultRoutine();
        routine.studentName = user.fullName || user.username;
        routine.studentPhone = user.phone || "";
        routine.goal = user.goal || routine.goal;
      }
    }
    if (user.role !== "admin") saveRoutine();
    setRole(user.role);
  }

  function selectStudentForBuilder(username, preserveDay) {
    const student = users.find((u) => u.username === username && u.role === "alumno");
    if (!student) return;
    selectedStudentUsername = student.username;
    if (routinesByStudent[student.username]) {
      routine = routinesByStudent[student.username];
    } else {
      routine = createDefaultRoutine();
      routine.studentName = student.fullName || student.username;
      routine.studentPhone = student.phone || "";
      routine.goal = student.goal || "Hipertrofia & Masa Muscular";
      routine.coachName = (session && session.fullName) || "Staff Desafío";
      routinesByStudent[student.username] = routine;
      saveRoutinesMap();
    }
    if (preserveDay) {
      if (activeDayIndex >= routine.days.length) activeDayIndex = 0;
    } else {
      activeDayIndex = 0;
      localStorage.setItem(ACTIVE_DAY_KEY, "0");
    }
  }

  function showAuthScreen(preselectRole) {
    appShell.style.display = "none";
    authScreen.classList.add("active");
    authError.textContent = "";
    authPassword.value = "";
    if (preselectRole) {
      openAuthForm(preselectRole);
    } else {
      authStepForm.classList.remove("active");
      authStepRole.classList.add("active");
    }
  }

  function openAuthForm(role) {
    selectedAuthRole = role;
    authStepRole.classList.remove("active");
    authStepForm.classList.add("active");
    const roleCfg = {
      profe: { pill: "ENTRENADOR", badge: "badge-cyan", btn: "btn-cyan", hint: "Por defecto: usuario y clave son tu <strong>DNI</strong> (ej. 30111222)." },
      alumno: { pill: "ALUMNO", badge: "badge-lime", btn: "btn-lime", hint: "Por defecto: usuario y clave son tu <strong>DNI</strong> (ej. 40111222)." },
      admin: { pill: "ADMINISTRADOR", badge: "badge-magenta", btn: "btn-magenta", hint: "Acceso de administrador configurado." }
    };
    const cfg = roleCfg[role] || roleCfg.alumno;
    authRolePill.textContent = cfg.pill;
    authRolePill.className = `badge ${cfg.badge}`;
    btnAuthSubmit.className = `btn ${cfg.btn}`;
    const labelEl = document.getElementById("auth-username-label");
    if (labelEl) {
      labelEl.textContent = role === "admin" ? "Usuario Administrador" : "Número de DNI (o usuario)";
    }
    authUsername.placeholder = role === "admin" ? "Ingresá tu usuario" : "Ej: tu número de DNI";
    authUsername.inputMode = role === "admin" ? "text" : "numeric";
    authPassword.inputMode = "text";
    authError.textContent = "";
    authUsername.value = "";
    authPassword.value = "";
  }

  const GOAL_METRICS_CONFIG = {
    "Descenso de Peso & Cardio": {
      initLabel: "Peso inicial (kg)",
      currLabel: "Peso actual (kg)",
      targLabel: "Peso objetivo (kg, opcional)",
      initPh: "Ej: 85",
      currPh: "Ej: 81",
      targPh: "Ej: 75",
      pillInit: "Inicial",
      unit: " kg",
      diffUnit: " kg"
    },
    "Hipertrofia & Masa Muscular": {
      initLabel: "Peso / medida inicial (kg)",
      currLabel: "Peso / medida actual (kg)",
      targLabel: "Meta (kg, opcional)",
      initPh: "Ej: 68",
      currPh: "Ej: 71.5",
      targPh: "Ej: 74",
      pillInit: "Inicial",
      unit: " kg",
      diffUnit: " kg"
    },
    "Fuerza & Potencia": {
      initLabel: "Carga inicial (kg)",
      currLabel: "Carga actual (kg)",
      targLabel: "Carga objetivo (kg, opcional)",
      initPh: "Ej: 60",
      currPh: "Ej: 80",
      targPh: "Ej: 90",
      pillInit: "Carga inicial",
      unit: " kg",
      diffUnit: " kg"
    },
    "Acondicionamiento Funcional": {
      initLabel: "Marca inicial (rondas/min)",
      currLabel: "Marca actual (rondas/min)",
      targLabel: "Meta (rondas/min, opcional)",
      initPh: "Ej: 10",
      currPh: "Ej: 15",
      targPh: "Ej: 20",
      pillInit: "Inicial",
      unit: " rondas",
      diffUnit: " rondas"
    },
    "Iniciación / Técnica Básica": {
      initLabel: "Nivel inicial (1 al 10)",
      currLabel: "Nivel actual (1 al 10)",
      targLabel: "Meta (1 al 10, opcional)",
      initPh: "Ej: 3",
      currPh: "Ej: 7",
      targPh: "Ej: 10",
      pillInit: "Nivel inicial",
      unit: "/10",
      diffUnit: " pts"
    }
  };

  function getGoalMetricsConfig(goal) {
    return GOAL_METRICS_CONFIG[goal] || GOAL_METRICS_CONFIG["Hipertrofia & Masa Muscular"];
  }

  function updateEvolutionLabelsForGoal(goal) {
    const cfg = getGoalMetricsConfig(goal);
    const lInit = document.getElementById("label-initial-weight");
    const lCurr = document.getElementById("label-current-weight");
    const lTarg = document.getElementById("label-target-weight");
    if (lInit) lInit.textContent = cfg.initLabel;
    if (lCurr) lCurr.textContent = cfg.currLabel;
    if (lTarg) lTarg.textContent = cfg.targLabel;
    if (inputInitialWeight) inputInitialWeight.placeholder = cfg.initPh;
    if (inputCurrentWeight) inputCurrentWeight.placeholder = cfg.currPh;
    if (inputTargetWeight) inputTargetWeight.placeholder = cfg.targPh;
  }

  function buildWeightPillsHtml(r) {
    if (!r) return "";
    const cfg = getGoalMetricsConfig(r.goal);
    const initW = r.initialWeight !== undefined && r.initialWeight !== "" ? Number(r.initialWeight) : null;
    const currW = r.currentWeight !== undefined && r.currentWeight !== "" ? Number(r.currentWeight) : null;
    const targW = r.targetWeight !== undefined && r.targetWeight !== "" ? Number(r.targetWeight) : null;
    const parts = [];
    if (initW !== null && !Number.isNaN(initW)) {
      parts.push(`<span class="weight-pill">${cfg.pillInit}: <strong>${initW}${cfg.unit}</strong></span>`);
    }
    if (currW !== null && !Number.isNaN(currW)) {
      parts.push(`<span class="weight-pill">Actual: <strong>${currW}${cfg.unit}</strong></span>`);
    }
    if (initW !== null && currW !== null && !Number.isNaN(initW) && !Number.isNaN(currW)) {
      const diff = Math.round((currW - initW) * 10) / 10;
      const sign = diff > 0 ? "+" : "";
      parts.push(`<span class="weight-pill weight-diff-pill">Avance: ${sign}${diff}${cfg.diffUnit}</span>`);
    }
    if (targW !== null && !Number.isNaN(targW)) {
      parts.push(`<span class="weight-pill">Meta: <strong>${targW}${cfg.unit}</strong></span>`);
    }
    if (r.weightUpdatedAt && parts.length > 0) {
      parts.push(`<span class="weight-pill">Control: ${escapeHtml(formatShortDate(r.weightUpdatedAt))}</span>`);
    }
    return parts.join("");
  }

  function syncFormInputs() {
    inputStudentName.value = routine.studentName || "";
    inputStudentPhone.value = routine.studentPhone || "";
    inputGoal.value = routine.goal || "Hipertrofia & Masa Muscular";
    if (inputCoachName) inputCoachName.value = routine.coachName || "";
    const toggleEvo = document.getElementById("toggle-show-evolution");
    if (toggleEvo) toggleEvo.checked = routine.showEvolution !== false;
    updateEvolutionLabelsForGoal(inputGoal.value);
    if (inputInitialWeight) inputInitialWeight.value = routine.initialWeight ?? "";
    if (inputCurrentWeight) inputCurrentWeight.value = routine.currentWeight ?? "";
    if (inputTargetWeight) inputTargetWeight.value = routine.targetWeight ?? "";
    const profeSummary = document.getElementById("profe-weight-summary");
    if (profeSummary) {
      const html = buildWeightPillsHtml(routine);
      profeSummary.innerHTML = html;
      profeSummary.style.display = html ? "flex" : "none";
    }
    const currentDay = routine.days[activeDayIndex];
    inputDayLabel.value = currentDay ? currentDay.label : "";
  }

  function renderStats() {
    const totalEx = routine.days.reduce((acc, d) => acc + d.items.length, 0);
    if (statExercisesCount) statExercisesCount.textContent = String(totalEx);
    if (statDaysCount) statDaysCount.textContent = String(routine.days.length);
  }

  function renderLibrary() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = allExercises.filter((ex) => {
      const matchMuscle = activeMuscleFilter === "Todos" || ex.muscle === activeMuscleFilter;
      const matchQuery = !q || ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q);
      return matchMuscle && matchQuery;
    });

    if (filtered.length === 0) {
      libraryList.innerHTML = `<div class="empty-state">No encontramos ejercicios con ese filtro. Podés crear uno propio con "+ Ejercicio propio".</div>`;
      return;
    }

    libraryList.innerHTML = filtered
      .map((ex) => {
        const badgeCls = MUSCLE_BADGE[ex.muscle] || "badge-cyan";
        return `
          <div class="lib-item">
            <div class="lib-info">
              <h4>${escapeHtml(ex.name)}</h4>
              <div class="lib-meta">
                <span class="badge ${badgeCls}">${escapeHtml(ex.muscle)}</span>
                <span>Video explicativo</span>
              </div>
            </div>
            <div class="lib-actions">
              <button class="btn btn-ghost btn-sm" type="button" data-video="${escapeHtml(ex.id)}">Video</button>
              <button class="btn btn-ghost btn-sm" type="button" data-edit-ex="${escapeHtml(ex.id)}">Editar</button>
              <button class="btn btn-danger-outline btn-sm" type="button" data-delete-ex="${escapeHtml(ex.id)}">Quitar</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderPickExList() {
    const pickListEl = document.getElementById("pick-ex-list");
    if (!pickListEl) return;
    const q = pickExQuery.trim().toLowerCase();
    const filtered = allExercises.filter((ex) => {
      const matchMuscle = pickExMuscle === "Todos" || ex.muscle === pickExMuscle;
      const matchQuery = !q || ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q);
      return matchMuscle && matchQuery;
    });
    if (filtered.length === 0) {
      pickListEl.innerHTML = `<div class="empty-state">No hay ejercicios con ese filtro. Podés agregar nuevos desde Biblioteca de Ejercicios.</div>`;
      return;
    }
    pickListEl.innerHTML = filtered
      .map((ex) => {
        const badgeCls = MUSCLE_BADGE[ex.muscle] || "badge-cyan";
        return `
          <div class="lib-item">
            <div class="lib-info">
              <h4>${escapeHtml(ex.name)}</h4>
              <div class="lib-meta">
                <span class="badge ${badgeCls}">${escapeHtml(ex.muscle)}</span>
                <span>Video explicativo</span>
              </div>
            </div>
            <div class="lib-actions">
              <button class="btn btn-ghost btn-sm" type="button" data-video="${escapeHtml(ex.id)}">Video</button>
              <button class="btn btn-cyan btn-sm" type="button" data-add="${escapeHtml(ex.id)}">+ Sumar</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function deleteExerciseFromLibrary(exId) {
    const ex = getExerciseById(exId);
    if (!window.confirm(`¿Seguro que querés quitar "${ex.name}" de la biblioteca?`)) return;

    const wasCustom = customExercises.some((c) => c.id === exId);
    if (wasCustom) {
      customExercises = customExercises.filter((c) => c.id !== exId);
      saveCustomExercises();
      sbDelete(SB_TABLES.customExercises, `id=eq.${encodeURIComponent(exId)}`);
    }
    const isDefault = window.DEFAULT_EXERCISES.some((d) => d.id === exId);
    if (isDefault) {
      if (!Array.isArray(appSettings.hiddenExercises)) appSettings.hiddenExercises = [];
      if (!appSettings.hiddenExercises.includes(exId)) {
        appSettings.hiddenExercises.push(exId);
        saveAppSettings();
        sbUpsert(
          SB_TABLES.routines,
          [
            {
              student_username: SETTINGS_DOC_ID,
              routine_data: appSettings,
              updated_at: new Date().toISOString()
            }
          ],
          "student_username"
        );
      }
    }
    allExercises = buildAllExercises();
    renderAll();
    showToast(`"${ex.name}" quitado de la biblioteca`);
  }

  function renderDayTabs(container) {
    container.innerHTML = routine.days
      .map((day, idx) => {
        const shortName = `Día ${idx + 1} de la semana`;
        return `<button type="button" class="day-tab ${idx === activeDayIndex ? "active" : ""}" data-day-idx="${idx}">${shortName} (${day.items.length})</button>`;
      })
      .join("");
  }

  function renderBuilder() {
    const day = routine.days[activeDayIndex];
    if (!day) return;

    if (day.items.length === 0) {
      builderList.innerHTML = `<div class="empty-state">Este día todavía no tiene ejercicios.<br/>Tocá <strong>+ Sumar</strong> en la biblioteca de la izquierda para armar la rutina.</div>`;
      return;
    }

    builderList.innerHTML = day.items
      .map((item, idx) => {
        const ex = getExerciseById(item.exerciseId);
        const badgeCls = MUSCLE_BADGE[ex.muscle] || "badge-cyan";
        return `
          <div class="builder-item" data-uid="${escapeHtml(item.uid)}">
            <div class="builder-item-top">
              <div>
                <span class="badge ${badgeCls}">${escapeHtml(ex.muscle)}</span>
                <h4>${idx + 1}. ${escapeHtml(ex.name)}</h4>
              </div>
              <div class="lib-actions">
                <button class="btn btn-ghost btn-sm" type="button" data-video="${escapeHtml(ex.id)}">Video</button>
                <button class="btn btn-ghost btn-sm" type="button" data-remove="${escapeHtml(item.uid)}" title="Quitar">&times;</button>
              </div>
            </div>
            <div class="builder-inputs">
              <div class="mini-field">
                <label>Series</label>
                <input type="text" value="${escapeHtml(item.sets)}" data-field="sets" data-uid="${escapeHtml(item.uid)}" />
              </div>
              <div class="mini-field">
                <label>Reps / Tiempo</label>
                <input type="text" value="${escapeHtml(item.reps)}" data-field="reps" data-uid="${escapeHtml(item.uid)}" />
              </div>
              <div class="mini-field">
                <label>Descanso</label>
                <input type="text" value="${escapeHtml(item.rest)}" data-field="rest" data-uid="${escapeHtml(item.uid)}" />
              </div>
            </div>
            <div class="mini-field">
              <label>Indicaciones del profe (opcional)</label>
              <input type="text" placeholder="Ej: Subir peso en la última serie" value="${escapeHtml(item.note)}" data-field="note" data-uid="${escapeHtml(item.uid)}" />
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderStudentView() {
    const name = routine.studentName.trim() || "Atleta";
    const titleEl = document.getElementById("student-view-title");
    if (titleEl) titleEl.textContent = `¡Hola, ${name}!`;
    if (session && session.role === "alumno") {
      headerUserLabel.textContent = `¡Hola, ${name}!`;
    }
    document.getElementById("student-view-meta").textContent =
      `Objetivo: ${routine.goal} · Profe: ${routine.coachName || "Staff Desafío"}`;
    const studentWeightRow = document.getElementById("student-weight-row");
    if (studentWeightRow) {
      const canShowEvo = routine.showEvolution !== false;
      const weightHtml = canShowEvo ? buildWeightPillsHtml(routine) : "";
      studentWeightRow.innerHTML = weightHtml;
      studentWeightRow.style.display = weightHtml ? "flex" : "none";
    }

    const day = routine.days[activeDayIndex];
    if (!day) return;

    document.getElementById("student-day-heading").textContent = day.label || `Día ${activeDayIndex + 1} de la semana`;

    // Alerta de cuota (solo alumno, días 1 al 10, si está activada por admin y no pagó)
    const cuotaAlertEl = document.getElementById("student-cuota-alert");
    const cuotaPaidCheck = document.getElementById("student-cuota-paid-check");
    if (cuotaAlertEl) {
      const dayOfMonth = new Date().getDate();
      const isAlumno = session && session.role === "alumno";
      const isPaid = isAlumno && isStudentPaidCurrentMonth(session.username);
      const shouldShowAlert =
        isAlumno &&
        appSettings.cuotaAlertEnabled !== false &&
        dayOfMonth >= 1 &&
        dayOfMonth <= 10 &&
        !isPaid;
      cuotaAlertEl.style.display = shouldShowAlert ? "flex" : "none";
      if (cuotaPaidCheck) cuotaPaidCheck.checked = isPaid;
      const mpBtn = document.getElementById("btn-student-mp-pay");
      if (mpBtn) {
        mpBtn.href = appSettings.mpLink || "#";
        mpBtn.style.display = "inline-flex";
      }
    }

    // Barra de progreso de asistencia (solo alumno)
    const attBadgeEl = document.getElementById("student-attendance-badge");
    const attTitleEl = document.getElementById("student-attendance-title");
    const attFillEl = document.getElementById("student-attendance-fill");
    const btnCheckin = document.getElementById("btn-student-checkin");
    if (attTitleEl && attFillEl && btnCheckin) {
      const dates = Array.isArray(routine.attendanceDates) ? routine.attendanceDates : [];
      const monthKey = getCurrentMonthKey();
      const todayKey = getTodayDateKey();
      if (attBadgeEl) {
        attBadgeEl.textContent = `ASISTENCIA DEL MES · ${formatShortDate(new Date().toISOString())}`;
      }
      const monthCount = dates.filter((d) => typeof d === "string" && d.startsWith(monthKey)).length;
      const targetDays = 12;
      const attPct = Math.min(100, Math.round((monthCount / targetDays) * 100));
      attTitleEl.textContent = `${monthCount} / ${targetDays} días este mes (${attPct}%)`;
      attFillEl.style.width = `${attPct}%`;
      const checkedToday = dates.includes(todayKey);
      btnCheckin.textContent = checkedToday ? "✓ Asistencia registrada hoy" : "Registrar asistencia hoy";
      btnCheckin.disabled = checkedToday;
    }

    const total = day.items.length;
    const doneCount = day.items.filter((i) => i.done).length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    document.getElementById("student-progress-pct").textContent = `${pct}%`;
    document.getElementById("student-progress-fill").style.width = `${pct}%`;

    if (total === 0) {
      studentWorkoutList.innerHTML = `<div class="empty-state">Tu profe todavía no cargó ejercicios para este día.</div>`;
      return;
    }

    studentWorkoutList.innerHTML = day.items
      .map((item) => {
        const ex = getExerciseById(item.exerciseId);
        const badgeCls = MUSCLE_BADGE[ex.muscle] || "badge-cyan";
        return `
          <div class="workout-card ${item.done ? "completed" : ""}">
            <div class="workout-left">
              <button class="check-btn" type="button" data-toggle-done="${escapeHtml(item.uid)}" aria-label="Marcar ejercicio completado">
                ${item.done ? "✓" : ""}
              </button>
              <div class="workout-info">
                <span class="badge ${badgeCls}">${escapeHtml(ex.muscle)}</span>
                <h3>${escapeHtml(ex.name)}</h3>
                <div class="workout-specs">
                  <span class="spec-pill">${escapeHtml(item.sets)} series</span>
                  <span class="spec-pill">${escapeHtml(item.reps)} reps</span>
                  <span class="spec-pill">Descanso: ${escapeHtml(item.rest)}</span>
                </div>
                ${item.note ? `<p class="workout-note">Nota del profe: ${escapeHtml(item.note)}</p>` : ""}
              </div>
            </div>
            <div class="workout-right">
              <button class="btn btn-cyan btn-sm" type="button" data-video="${escapeHtml(ex.id)}">
                Ver Video Explicativo
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function matchesStudentQuery(user, q) {
    const query = (q || "").trim().toLowerCase();
    if (!query) return true;
    return (
      (user.fullName || "").toLowerCase().includes(query) ||
      (user.username || "").toLowerCase().includes(query) ||
      (user.dni || "").toLowerCase().includes(query)
    );
  }

  function renderStudentsList() {
    if (!studentsListEl) return;
    const allStudents = users.filter((u) => u.role === "alumno");
    const students = allStudents.filter((u) => matchesStudentQuery(u, profeStudentSearch));
    if (allStudents.length === 0) {
      studentsListEl.innerHTML = `<div class="empty-state">Todavía no creaste cuentas de alumnos. Tocá <strong>+ Crear cuenta de alumno</strong>.</div>`;
      return;
    }
    if (students.length === 0) {
      studentsListEl.innerHTML = `<div class="empty-state">No se encontraron alumnos con ese nombre o DNI.</div>`;
      return;
    }
    studentsListEl.innerHTML = students
      .map((st) => {
        const isActive = st.username === selectedStudentUsername;
        const stRoutine = routinesByStudent[st.username];
        const exCount = stRoutine ? stRoutine.days.reduce((a, d) => a + d.items.length, 0) : 0;
        const daysCount = stRoutine ? stRoutine.days.length : 0;
        const paid = isStudentPaidCurrentMonth(st.username);
        return `
          <div class="student-card ${isActive ? "active" : ""}" data-highlight-student="${escapeHtml(st.username)}">
            <div class="student-card-top">
              <h4>${escapeHtml(st.fullName || st.username)}</h4>
              <span class="badge ${isActive ? "badge-lime" : "badge-cyan"}">${isActive ? "ACTIVO" : `@${escapeHtml(st.username)}`}</span>
            </div>
            <div class="student-card-meta">
              <span>DNI: <strong>${escapeHtml(st.username)}</strong></span>
              <span>Objetivo: ${escapeHtml(st.goal || "Personalizado")}</span>
              <span>${daysCount} días · ${exCount} ejercicios · Cuota: <strong>${paid ? "Pagada" : "Pendiente"}</strong></span>
            </div>
            <div class="student-card-actions">
              <button type="button" class="btn btn-cyan btn-sm" data-select-student="${escapeHtml(st.username)}">Editar rutina</button>
              <button type="button" class="btn btn-outline btn-sm" data-reset-pwd="${escapeHtml(st.username)}" data-reset-role="alumno">Resetear clave</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-delete-user="${escapeHtml(st.username)}" data-delete-role="alumno">Eliminar al alumno</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function applyAdminSectionVisibility() {
    document.querySelectorAll("[data-admin-panel]").forEach((panel) => {
      const key = panel.dataset.adminPanel;
      panel.style.display = activeAdminSection === "all" || activeAdminSection === key ? "" : "none";
    });
    document.querySelectorAll("[data-admin-section]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.adminSection === activeAdminSection);
    });
  }

  function renderAdminCuotasReport(allAlumnos) {
    const monthInput = document.getElementById("admin-cuotas-month");
    const paidCountEl = document.getElementById("admin-cuotas-paid-count");
    const pendingCountEl = document.getElementById("admin-cuotas-pending-count");
    const paidListEl = document.getElementById("admin-cuotas-paid-list");
    const pendingListEl = document.getElementById("admin-cuotas-pending-list");
    if (!paidListEl || !pendingListEl) return;

    const monthKey = selectedCuotasMonth || getCurrentMonthKey();
    if (monthInput && monthInput.value !== monthKey) {
      monthInput.value = monthKey;
    }

    const paidRows = [];
    const pendingRows = [];
    allAlumnos.forEach((a) => {
      const history = getStudentPaymentHistory(a.username);
      const record = history.find((h) => h.month === monthKey);
      if (record) {
        paidRows.push({ user: a, paidAt: record.paidAt || "" });
      } else {
        pendingRows.push({ user: a });
      }
    });

    if (paidCountEl) paidCountEl.textContent = String(paidRows.length);
    if (pendingCountEl) pendingCountEl.textContent = String(pendingRows.length);

    // Calcular asistencias del mes y de hoy (combinando check-ins del alumno y registros del profe)
    const todayKey = getTodayDateKey();
    const dailyMap = appSettings.dailyStats && typeof appSettings.dailyStats === "object" ? appSettings.dailyStats : {};
    const todayProfeSet = new Set(Array.isArray(dailyMap[todayKey]) ? dailyMap[todayKey] : []);
    let monthAttTotal = 0;
    let todayAttTotal = 0;

    const acRows = allAlumnos.map((a) => {
      const r = routinesByStudent[a.username];
      const history = getStudentPaymentHistory(a.username);
      const record = history.find((h) => h.month === monthKey);
      const stuDates = r && Array.isArray(r.attendanceDates) ? r.attendanceDates : [];
      const profeMonthDays = Object.keys(dailyMap).filter(
        (d) => d.startsWith(monthKey) && Array.isArray(dailyMap[d]) && dailyMap[d].includes(a.username)
      );
      const mergedMonthSet = new Set([
        ...stuDates.filter((d) => typeof d === "string" && d.startsWith(monthKey)),
        ...profeMonthDays
      ]);
      const monthCount = mergedMonthSet.size;
      const trainedToday = stuDates.includes(todayKey) || todayProfeSet.has(a.username);
      monthAttTotal += monthCount;
      if (trainedToday) todayAttTotal += 1;
      return {
        user: a,
        paid: Boolean(record),
        paidAt: record ? record.paidAt || "" : "",
        monthCount,
        trainedToday,
        totalHistoryCount: history.length
      };
    });

    const monthAttEl = document.getElementById("admin-month-att-count");
    const todayAttEl = document.getElementById("admin-today-att-count");
    if (monthAttEl) monthAttEl.textContent = String(monthAttTotal);
    if (todayAttEl) todayAttEl.textContent = String(todayAttTotal);

    const acTbody = document.getElementById("admin-ac-table-body");
    if (acTbody) {
      const filteredAc = acRows.filter((row) => matchesStudentQuery(row.user, adminAcSearch));
      acTbody.innerHTML = filteredAc.length
        ? filteredAc
            .map(
              (row) => `
          <tr>
            <td><strong>${escapeHtml(row.user.fullName || row.user.username)}</strong></td>
            <td>${escapeHtml(row.user.username)}</td>
            <td>
              <label class="paid-check-label" style="padding: 4px 9px; font-size: 0.78rem;">
                <input type="checkbox" data-toggle-paid-month="${escapeHtml(row.user.username)}" data-month-key="${escapeHtml(monthKey)}" ${row.paid ? "checked" : ""} />
                <span>${row.paid ? `Pagó${row.paidAt ? ` (${formatShortDate(row.paidAt)})` : ""}` : "Pendiente"}</span>
              </label>
            </td>
            <td><strong>${row.monthCount}</strong> días</td>
            <td><span class="badge ${row.trainedToday ? "badge-lime" : "badge-cyan"}">${row.trainedToday ? "Sí" : "No"}</span></td>
          </tr>
        `
            )
            .join("")
        : `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);">Sin resultados</td></tr>`;
    }

    document.querySelectorAll("[data-ac-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.acTab === activeAcTab);
    });
    ["resumen", "pagos", "diaria"].forEach((k) => {
      const pane = document.getElementById(`admin-ac-${k}`);
      if (pane) pane.style.display = activeAcTab === k ? "" : "none";
    });

    paidListEl.innerHTML = paidRows.length
      ? paidRows
          .map(
            ({ user, paidAt }) => `
          <div class="payment-history-row">
            <div>
              <strong>${escapeHtml(user.fullName || user.username)}</strong>
              <span class="payment-history-meta"> · DNI ${escapeHtml(user.username)}${paidAt ? ` · ${escapeHtml(formatShortDate(paidAt))}` : ""}</span>
            </div>
            <label class="paid-check-label">
              <input type="checkbox" data-toggle-paid-month="${escapeHtml(user.username)}" data-month-key="${escapeHtml(monthKey)}" checked />
              <span>Pagado</span>
            </label>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Ningún alumno registró pago en ${escapeHtml(formatMonthLabel(monthKey))}.</div>`;

    pendingListEl.innerHTML = pendingRows.length
      ? pendingRows
          .map(
            ({ user }) => `
          <div class="payment-history-row">
            <div>
              <strong>${escapeHtml(user.fullName || user.username)}</strong>
              <span class="payment-history-meta"> · DNI ${escapeHtml(user.username)}</span>
            </div>
            <label class="paid-check-label">
              <input type="checkbox" data-toggle-paid-month="${escapeHtml(user.username)}" data-month-key="${escapeHtml(monthKey)}" />
              <span>Tildar pagado</span>
            </label>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">¡Todos los alumnos pagaron ${escapeHtml(formatMonthLabel(monthKey))}!</div>`;
  }

  function renderAdminStatsReport(allAlumnos) {
    const dateInput = document.getElementById("admin-stats-date");
    const totalEl = document.getElementById("admin-stats-total");
    const nowEl = document.getElementById("admin-stats-now");
    const finishedEl = document.getElementById("admin-stats-finished");
    const listEl = document.getElementById("admin-stats-list");
    const historyEl = document.getElementById("admin-stats-history");
    if (!totalEl || !listEl || !historyEl) return;

    const dateKey = selectedStatsDate || getTodayDateKey();
    if (dateInput && dateInput.value !== dateKey) {
      dateInput.value = dateKey;
    }

    const dailyMap = appSettings.dailyStats && typeof appSettings.dailyStats === "object" ? appSettings.dailyStats : {};
    const dayUsers = Array.isArray(dailyMap[dateKey]) ? dailyMap[dateKey] : [];
    const presentSet = new Set(Array.isArray(appSettings.presentStudents) ? appSettings.presentStudents : []);
    const isToday = dateKey === getTodayDateKey();

    let nowCount = 0;
    let finishedCount = 0;
    const rowsHtml = dayUsers
      .map((uname) => {
        const userObj = allAlumnos.find((a) => a.username === uname);
        const displayName = userObj ? userObj.fullName || uname : uname;
        const isNow = isToday && presentSet.has(uname);
        if (isNow) nowCount += 1;
        else finishedCount += 1;
        return `
          <div class="payment-history-row">
            <div>
              <strong>${escapeHtml(displayName)}</strong>
              <span class="payment-history-meta"> · DNI ${escapeHtml(uname)}</span>
            </div>
            <span class="badge ${isNow ? "badge-lime" : "badge-cyan"}">${isNow ? "En el gym ahora" : "Terminó"}</span>
          </div>
        `;
      })
      .join("");

    totalEl.textContent = String(dayUsers.length);
    if (nowEl) nowEl.textContent = String(nowCount);
    if (finishedEl) finishedEl.textContent = String(finishedCount);

    listEl.innerHTML = dayUsers.length
      ? rowsHtml
      : `<div class="empty-state">No hubo alumnos marcados como presentes el ${escapeHtml(dateKey.split("-").reverse().join("/"))}.</div>`;

    const recentDates = Object.keys(dailyMap)
      .filter((d) => Array.isArray(dailyMap[d]) && dailyMap[d].length > 0)
      .sort((a, b) => b.localeCompare(a))
      .slice(0, 14);

    historyEl.innerHTML = recentDates.length
      ? recentDates
          .map(
            (d) => `
          <div class="payment-history-row">
            <strong>${escapeHtml(d.split("-").reverse().join("/"))}</strong>
            <span class="badge badge-lime">${dailyMap[d].length} alumnos</span>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Todavía no hay días registrados en estadísticas.</div>`;
  }

  function renderAdminView() {
    if (!adminProfesList || !adminStudentsList) return;
    applyAdminSectionVisibility();
    const profes = users.filter((u) => u.role === "profe");
    const allAlumnos = users.filter((u) => u.role === "alumno");
    const alumnos = allAlumnos.filter((u) => matchesStudentQuery(u, adminStudentSearch));
    renderAdminCuotasReport(allAlumnos);
    renderAdminStatsReport(allAlumnos);

    const toggleEl = document.getElementById("toggle-admin-cuota-alert");
    const toggleLabelEl = document.getElementById("toggle-admin-cuota-label");
    if (toggleEl) toggleEl.checked = appSettings.cuotaAlertEnabled !== false;
    if (toggleLabelEl) {
      toggleLabelEl.textContent =
        appSettings.cuotaAlertEnabled !== false ? "Alerta de cuota activada" : "Alerta de cuota desactivada";
    }
    const adminMpInput = document.getElementById("admin-mp-link");
    if (adminMpInput && document.activeElement !== adminMpInput) {
      adminMpInput.value = appSettings.mpLink || "";
    }

    document.getElementById("admin-stat-profes").textContent = String(profes.length);
    document.getElementById("admin-stat-alumnos").textContent = String(allAlumnos.length);

    adminProfesList.innerHTML = profes.length
      ? profes
          .map(
            (p) => `
          <div class="student-card">
            <div class="student-card-top">
              <h4>${escapeHtml(p.fullName || p.username)}</h4>
              <span class="badge badge-cyan">ENTRENADOR</span>
            </div>
            <div class="student-card-meta">
              <span>DNI / Usuario: <strong>${escapeHtml(p.username)}</strong></span>
              <span>Clave: <strong>${p.password ? escapeHtml(p.password) : "Protegida (reseteable al DNI)"}</strong></span>
            </div>
            <div class="student-card-actions">
              <button type="button" class="btn btn-outline btn-sm" data-reset-pwd="${escapeHtml(p.username)}" data-reset-role="profe">Resetear clave</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-delete-user="${escapeHtml(p.username)}" data-delete-role="profe">Eliminar al profesor</button>
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">Todavía no agregaste profesores.</div>`;

    const currentMonthKey = getCurrentMonthKey();
    const currentMonthLabel = formatMonthLabel(currentMonthKey);

    if (allAlumnos.length === 0) {
      adminStudentsList.innerHTML = `<div class="empty-state">Todavía no hay alumnos registrados.</div>`;
    } else {
      adminStudentsList.innerHTML = alumnos.length
        ? alumnos
            .map((a) => {
              const paid = isStudentPaidCurrentMonth(a.username);
              const history = getStudentPaymentHistory(a.username);
              const currentRecord = history.find((h) => h.month === currentMonthKey);
              const paidDateStr = currentRecord && currentRecord.paidAt ? ` (${formatShortDate(currentRecord.paidAt)})` : "";
              const historyHtml = history.length
                ? `<div class="payment-history-pills">${history
                    .map((h) => {
                      const d = h.paidAt ? ` · ${formatShortDate(h.paidAt)}` : "";
                      return `<span class="payment-pill">${escapeHtml(formatMonthLabel(h.month))}${escapeHtml(d)}</span>`;
                    })
                    .join("")}</div>`
                : `<span>Sin pagos registrados todavía</span>`;

              const isExpanded = expandedAdminStudent === a.username;
              return `
          <div class="student-card admin-student-card ${isExpanded ? "active" : "collapsed"}" data-toggle-admin-student="${escapeHtml(a.username)}">
            <div class="student-card-top">
              <div>
                <h4>${escapeHtml(a.fullName || a.username)}</h4>
                <div class="admin-student-sub">DNI ${escapeHtml(a.username)}</div>
              </div>
              <div class="lib-actions">
                <span class="badge ${paid ? "badge-lime" : "badge-magenta"}">${paid ? "PAGADO" : "PENDIENTE"}</span>
                <span style="color:var(--text-muted);font-size:0.9rem;">${isExpanded ? "▴" : "▾"}</span>
              </div>
            </div>
            <div class="student-card-meta">
              <span>DNI / Usuario: <strong>${escapeHtml(a.username)}</strong></span>
              <span>Clave: <strong>${a.password ? escapeHtml(a.password) : "Protegida (reseteable al DNI)"}</strong></span>
              <span>Objetivo: ${escapeHtml(a.goal || "Personalizado")}</span>
              <span>Cuota ${escapeHtml(currentMonthLabel)}: <strong>${paid ? `Pagada${paidDateStr}` : "Pendiente"}</strong></span>
            </div>
            <div class="payment-history-inline">
              <span>Historial de pagos:</span>
              ${historyHtml}
            </div>
            <div class="student-card-actions">
              <label class="paid-check-label">
                <input type="checkbox" data-toggle-paid="${escapeHtml(a.username)}" ${paid ? "checked" : ""} />
                <span>${paid ? "Cuota pagada" : "Tildar pagado"}</span>
              </label>
              <button type="button" class="btn btn-outline btn-sm" data-reset-pwd="${escapeHtml(a.username)}" data-reset-role="alumno">Resetear clave</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-delete-user="${escapeHtml(a.username)}" data-delete-role="alumno">Eliminar al alumno</button>
            </div>
          </div>
        `;
            })
            .join("")
        : `<div class="empty-state">No se encontraron alumnos con ese nombre o DNI.</div>`;
    }
  }

  function updateStickyBannerOffset() {
    const banner = document.getElementById("profe-editing-banner");
    const header = document.querySelector(".app-header");
    if (banner && header) {
      banner.style.top = `${header.offsetHeight + 8}px`;
    }
  }

  function triggerPhoneNotification(notif) {
    if (!notif || !notif.id || !notif.message) return;
    if (localStorage.getItem(LAST_PUSHED_NOTIF_KEY) === notif.id) return;
    localStorage.setItem(LAST_PUSHED_NOTIF_KEY, notif.id);

    const title = notif.title || "Desafío Gimnasio";
    const body = notif.message;

    // 1. Puente nativo Android (Capacitor LocalNotifications o WebView bridge)
    try {
      const capLocal = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
      if (capLocal && typeof capLocal.schedule === "function") {
        capLocal.schedule({
          notifications: [
            {
              id: Math.floor(Date.now() % 2147483647),
              title,
              body,
              schedule: { at: new Date(Date.now() + 250) }
            }
          ]
        });
        return;
      }
      if (window.AndroidNotificationBridge && typeof window.AndroidNotificationBridge.showNotification === "function") {
        window.AndroidNotificationBridge.showNotification(title, body);
        return;
      }
    } catch {
      // fallback to Web Notification
    }

    // 2. Web / PWA Notification API
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, {
          body,
          icon: "./assets/logo-desafio.jpg"
        });
      }
    } catch {
      // ignore on unsupported environments
    }
  }

  function renderNotifications() {
    const notif = appSettings.activeNotification;
    const hasNotif = Boolean(notif && notif.message);

    const studentBanner = document.getElementById("student-notif-banner");
    if (studentBanner) {
      const showForStudent = hasNotif && session && session.role === "alumno";
      studentBanner.style.display = showForStudent ? "flex" : "none";
      if (showForStudent) {
        document.getElementById("student-notif-title").textContent = notif.title || "Aviso de Desafío Gimnasio";
        document.getElementById("student-notif-msg").textContent = notif.message;
      }
    }

    const adminPreview = document.getElementById("admin-notif-preview");
    if (adminPreview) {
      adminPreview.textContent =
        hasNotif
          ? `Aviso activo (${formatShortDate(notif.createdAt)}): "${notif.title || "Aviso"} — ${notif.message}"`
          : "No hay ningún aviso publicado actualmente.";
    }

    if (hasNotif && session && session.role === "alumno") {
      triggerPhoneNotification(notif);
      const modalNotif = document.getElementById("modal-student-notif");
      if (modalNotif && localStorage.getItem(DISMISSED_NOTIF_KEY) !== notif.id) {
        localStorage.setItem(DISMISSED_NOTIF_KEY, notif.id);
        document.getElementById("modal-notif-title").textContent = notif.title || "Aviso de Desafío Gimnasio";
        document.getElementById("modal-notif-msg").textContent = notif.message;
        modalNotif.classList.add("open");
        modalNotif.setAttribute("aria-hidden", "false");
      }
    } else {
      closeModal("modal-student-notif");
    }
  }

  function saveAppSettingsToSupabase() {
    saveAppSettings();
    sbUpsert(
      SB_TABLES.routines,
      [
        {
          student_username: SETTINGS_DOC_ID,
          routine_data: appSettings,
          updated_at: new Date().toISOString()
        }
      ],
      "student_username"
    );
  }

  function togglePresentStudent(username, recordAttendance) {
    if (!username) return;
    const list = Array.isArray(appSettings.presentStudents) ? [...appSettings.presentStudents] : [];
    const idx = list.indexOf(username);
    const st = users.find((u) => u.username === username);
    const stName = st ? st.fullName || st.username : username;

    if (idx < 0) {
      list.unshift(username);
      appSettings.presentStudents = list;
      saveAppSettingsToSupabase();
      renderProfeAhoraView();
      showToast(`${stName} marcado como presente ahora`);
      return;
    }

    list.splice(idx, 1);
    appSettings.presentStudents = list;

    if (recordAttendance) {
      const todayKey = getTodayDateKey();
      if (!appSettings.dailyStats || typeof appSettings.dailyStats !== "object") {
        appSettings.dailyStats = {};
      }
      const dayList = Array.isArray(appSettings.dailyStats[todayKey]) ? [...appSettings.dailyStats[todayKey]] : [];
      if (!dayList.includes(username)) {
        dayList.push(username);
        appSettings.dailyStats[todayKey] = dayList;
      }

      // También registrar en la asistencia mensual del alumno
      let stRoutine = routinesByStudent[username];
      if (!stRoutine) {
        stRoutine = createDefaultRoutine();
        if (st) {
          stRoutine.studentName = st.fullName || st.username;
          stRoutine.studentPhone = st.phone || "";
          stRoutine.goal = st.goal || stRoutine.goal;
        }
      }
      if (!Array.isArray(stRoutine.attendanceDates)) stRoutine.attendanceDates = [];
      if (!stRoutine.attendanceDates.includes(todayKey)) {
        stRoutine.attendanceDates.push(todayKey);
        routinesByStudent[username] = stRoutine;
        saveRoutinesMap();
        pushRoutineToSupabase(username, stRoutine);
      }
      saveAppSettingsToSupabase();
      renderProfeAhoraView();
      renderAdminView();
      showToast(`${stName} terminó · Asistencia registrada`);
    } else {
      saveAppSettingsToSupabase();
      renderProfeAhoraView();
      showToast(`${stName} quitado sin marcar asistencia`);
    }
  }

  function renderProfeAhoraView() {
    const activeListEl = document.getElementById("profe-ahora-active-list");
    const expandedEl = document.getElementById("profe-ahora-expanded");
    const pickerEl = document.getElementById("profe-ahora-picker");
    const countEl = document.getElementById("profe-ahora-count");
    if (!activeListEl || !pickerEl) return;

    const allAlumnos = users.filter((u) => u.role === "alumno");
    const presentSet = new Set(Array.isArray(appSettings.presentStudents) ? appSettings.presentStudents : []);
    const presentUsers = allAlumnos.filter((a) => presentSet.has(a.username));

    if (expandedPresentUsername && !presentSet.has(expandedPresentUsername)) {
      expandedPresentUsername = "";
    }

    if (countEl) countEl.textContent = `${presentUsers.length} Presentes`;

    activeListEl.innerHTML = presentUsers.length
      ? presentUsers
          .map((st) => {
            const isExpanded = st.username === expandedPresentUsername;
            return `
          <div class="ahora-pill-wrap">
            <button type="button" class="ahora-mini-pill ${isExpanded ? "active" : ""}" data-expand-present="${escapeHtml(st.username)}">
              <span>${escapeHtml(st.fullName || st.username)}</span>
              <span>${isExpanded ? "▴" : "▾"}</span>
            </button>
            <button type="button" class="ahora-pill-x" data-cancel-present="${escapeHtml(st.username)}" title="Quitar (error de selección)" aria-label="Quitar por error">&times;</button>
          </div>
        `;
          })
          .join("")
      : `<div class="empty-state">Todavía no marcaste alumnos presentes en este turno. Tocá alguno abajo para agregarlo.</div>`;

    if (expandedEl) {
      const targetUser = presentUsers.find((u) => u.username === expandedPresentUsername);
      if (!targetUser) {
        expandedEl.style.display = "none";
        expandedEl.innerHTML = "";
      } else {
        const stRoutine = routinesByStudent[targetUser.username] || createDefaultRoutine();
        const days = Array.isArray(stRoutine.days) ? stRoutine.days : [];
        if (expandedPresentDayIdx >= days.length) expandedPresentDayIdx = 0;
        const currentDay = days[expandedPresentDayIdx];
        const dayTabsHtml = days
          .map(
            (d, idx) =>
              `<button type="button" class="day-tab ${idx === expandedPresentDayIdx ? "active" : ""}" data-ahora-day-idx="${idx}">Día ${idx + 1} (${d.items.length})</button>`
          )
          .join("");
        const itemsHtml =
          currentDay && currentDay.items.length
            ? currentDay.items
                .map((item, i) => {
                  const ex = getExerciseById(item.exerciseId);
                  return `
                  <div class="ahora-routine-item">
                    <strong>${i + 1}. ${escapeHtml(ex.name)}</strong>
                    <span class="payment-history-meta">${escapeHtml(item.sets)}x${escapeHtml(item.reps)} · Desc: ${escapeHtml(item.rest)}</span>
                  </div>
                `;
                })
                .join("")
            : `<div class="empty-state">Este día no tiene ejercicios cargados.</div>`;

        expandedEl.style.display = "flex";
        expandedEl.innerHTML = `
          <div class="card-header" style="margin-bottom: 0;">
            <div>
              <h3 style="margin: 0; font-size: 1.2rem;">${escapeHtml(targetUser.fullName || targetUser.username)}</h3>
              <p class="card-sub">DNI ${escapeHtml(targetUser.username)} · ${escapeHtml(targetUser.goal || "Personalizado")}</p>
            </div>
            <div class="lib-actions">
              <button type="button" class="btn btn-cyan btn-sm" data-select-student="${escapeHtml(targetUser.username)}">Editar rutina</button>
              <button type="button" class="btn btn-lime btn-sm" data-finish-present="${escapeHtml(targetUser.username)}">Terminó</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-cancel-present="${escapeHtml(targetUser.username)}" title="Quitar por error">&times;</button>
            </div>
          </div>
          <div class="day-tabs">${dayTabsHtml}</div>
          <div class="ahora-routine-list">${itemsHtml}</div>
        `;
      }
    }

    const filteredPicker = allAlumnos.filter((a) => matchesStudentQuery(a, profeAhoraSearch));
    pickerEl.innerHTML = filteredPicker.length
      ? filteredPicker
          .map((a) => {
            const isPresent = presentSet.has(a.username);
            return `
          <button type="button" class="ahora-pick-chip ${isPresent ? "present" : ""}" data-toggle-present="${escapeHtml(a.username)}">
            <span>${escapeHtml(a.fullName || a.username)}</span>
            <span class="badge ${isPresent ? "badge-lime" : "badge-cyan"}">${isPresent ? "✓ Presente" : "+ Marcar"}</span>
          </button>
        `;
          })
          .join("")
      : `<div class="empty-state">No se encontraron alumnos con ese nombre o DNI.</div>`;
  }

  function renderAll() {
    const profeStudentsPanel = document.getElementById("profe-students-panel");
    const profeAhoraPanel = document.getElementById("profe-ahora-panel");
    const profeLibraryPanel = document.getElementById("profe-library-panel");
    const profeWorkspace = document.getElementById("profe-student-workspace");
    const profeEditingName = document.getElementById("profe-editing-name");

    if (profeStudentsPanel) {
      profeStudentsPanel.style.display =
        activeProfeSection === "alumnos" && !profeHasSelectedStudent ? "" : "none";
    }
    if (profeAhoraPanel) {
      profeAhoraPanel.style.display =
        activeProfeSection === "ahora" && !profeHasSelectedStudent ? "" : "none";
    }
    if (profeLibraryPanel) {
      profeLibraryPanel.style.display = activeProfeSection === "biblioteca" ? "" : "none";
    }
    if (profeWorkspace) {
      profeWorkspace.style.display =
        (activeProfeSection === "alumnos" || activeProfeSection === "ahora") && profeHasSelectedStudent ? "" : "none";
    }
    if (profeEditingName) {
      profeEditingName.textContent = `${routine.studentName || selectedStudentUsername || "Alumno"} (DNI ${selectedStudentUsername || "-"})`;
    }
    updateStickyBannerOffset();
    document.querySelectorAll("[data-profe-section]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.profeSection === activeProfeSection);
    });
    const btnAddDay = document.getElementById("btn-add-day");
    if (btnAddDay) {
      btnAddDay.disabled = Boolean(routine && Array.isArray(routine.days) && routine.days.length >= 6);
    }
    const btnRemoveDay = document.getElementById("btn-remove-day");
    if (btnRemoveDay) {
      btnRemoveDay.disabled = !routine || !Array.isArray(routine.days) || routine.days.length <= 1;
    }
    syncFormInputs();
    renderAdminView();
    renderStudentsList();
    renderProfeAhoraView();
    renderStats();
    renderLibrary();
    renderPickExList();
    renderDayTabs(profeDayTabs);
    renderDayTabs(studentDayTabs);
    renderBuilder();
    renderStudentView();
    renderNotifications();
  }

  // Video helpers
  function extractYoutubeId(url) {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : null;
  }

  function openVideoModal(exerciseId) {
    const ex = getExerciseById(exerciseId);
    const modal = document.getElementById("modal-video");
    const badge = document.getElementById("modal-video-muscle");
    badge.textContent = ex.muscle;
    badge.className = `badge ${MUSCLE_BADGE[ex.muscle] || "badge-cyan"}`;
    document.getElementById("modal-video-title").textContent = ex.name;
    document.getElementById("modal-video-tips").textContent = ex.tips || "Mantené postura controlada y respiración fluida.";

    const wrap = document.getElementById("modal-video-frame-wrap");
    const extLink = document.getElementById("modal-video-external");
    const ytId = extractYoutubeId(ex.videoUrl);

    if (ytId) {
      wrap.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}?rel=0" title="${escapeHtml(ex.name)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      extLink.href = ex.videoUrl;
      extLink.style.display = "inline-flex";
    } else if (ex.videoUrl) {
      wrap.innerHTML = `<div class="empty-state" style="height:100%;display:grid;place-items:center;">Video externo disponible en el botón de abajo.</div>`;
      extLink.href = ex.videoUrl;
      extLink.style.display = "inline-flex";
    } else {
      wrap.innerHTML = `<div class="empty-state" style="height:100%;display:grid;place-items:center;">Sin enlace de video cargado para este ejercicio.</div>`;
      extLink.style.display = "none";
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (id === "modal-video") {
      document.getElementById("modal-video-frame-wrap").innerHTML = "";
    }
  }

  function generateShareUrl() {
    const clean = {
      ...routine,
      days: routine.days.map((d) => ({
        ...d,
        items: d.items.map((i) => ({ ...i, done: false }))
      }))
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(clean))));
    const base = window.location.href.split("#")[0];
    return `${base}#rutina=${encoded}`;
  }

  // Timer helpers
  function updateTimerDisplay() {
    const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const secs = String(timerSeconds % 60).padStart(2, "0");
    document.getElementById("timer-display").textContent = `${mins}:${secs}`;
  }

  let timerAudioCtx = null;

  function unlockTimerAudio() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!timerAudioCtx) timerAudioCtx = new Ctx();
      if (timerAudioCtx.state === "suspended") {
        timerAudioCtx.resume();
      }
    } catch {
      // ignore audio context errors
    }
  }

  function playTimerDoneSound() {
    try {
      if (navigator.vibrate) {
        navigator.vibrate([250, 120, 250, 120, 350]);
      }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!timerAudioCtx) timerAudioCtx = new Ctx();
      if (timerAudioCtx.state === "suspended") {
        timerAudioCtx.resume();
      }
      const now = timerAudioCtx.currentTime;
      const notes = [
        { start: 0, dur: 0.16, freq: 880 },
        { start: 0.22, dur: 0.16, freq: 880 },
        { start: 0.44, dur: 0.34, freq: 1174.66 }
      ];
      notes.forEach(({ start, dur, freq }) => {
        const osc = timerAudioCtx.createOscillator();
        const gain = timerAudioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(0.45, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(timerAudioCtx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      });
    } catch {
      // ignore audio errors
    }
  }

  function openTimerDoneModal() {
    const modal = document.getElementById("modal-timer-done");
    if (modal) {
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }
  }

  function toggleTimer() {
    const btn = document.getElementById("btn-timer-toggle");
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      btn.textContent = "Iniciar";
      return;
    }
    unlockTimerAudio();
    btn.textContent = "Parar";
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds -= 1;
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        btn.textContent = "Iniciar";
        playTimerDoneSound();
        openTimerDoneModal();
      }
    }, 1000);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Event Listeners (Auth)
  document.querySelectorAll("[data-choose-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pushAppHistoryState();
      openAuthForm(btn.dataset.chooseRole);
    });
  });

  document.getElementById("btn-auth-back").addEventListener("click", () => {
    authStepForm.classList.remove("active");
    authStepRole.classList.add("active");
    authError.textContent = "";
  });

  document.getElementById("auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawUser = authUsername.value.trim();
    const username = selectedAuthRole === "admin" ? rawUser.toLowerCase() : rawUser.replace(/\D/g, "");
    const password = authPassword.value.trim();

    if (!username || !password) {
      authError.textContent =
        selectedAuthRole === "admin" ? "Completá usuario y contraseña." : "Ingresá tu número de DNI y contraseña.";
      return;
    }

    let found = null;
    const rpcRes = await sbRpc("desafio_gym_login", {
      p_username: username,
      p_password: password,
      p_role: selectedAuthRole
    });
    if (Array.isArray(rpcRes)) {
      found = rpcRes.length > 0 ? dbToUser(rpcRes[0]) : null;
    } else {
      found = users.find(
        (u) => u.username.toLowerCase() === username && u.password === password && u.role === selectedAuthRole
      );
      if (!found) {
        await syncUsersFromSupabase();
        found = users.find(
          (u) => u.username.toLowerCase() === username && u.password === password && u.role === selectedAuthRole
        );
      }
    }
    if (!found) {
      authError.textContent = "Usuario/DNI, contraseña o perfil incorrecto.";
      return;
    }
    saveSession(found);
    await syncUsersFromSupabase();
    await syncRoutinesFromSupabase();
    enterAppWithSession(found);
    showToast(`Sesión iniciada como ${found.fullName}`);
  });

  document.getElementById("btn-open-change-pwd").addEventListener("click", () => {
    document.getElementById("change-pwd-error").textContent = "";
    document.getElementById("form-change-pwd").reset();
    const modal = document.getElementById("modal-change-pwd");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });

  document.getElementById("form-change-pwd").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!session) return;
    const currentPwd = document.getElementById("pwd-current").value;
    const newPwd = document.getElementById("pwd-new").value;
    const confirmPwd = document.getElementById("pwd-confirm").value;
    const errEl = document.getElementById("change-pwd-error");

    if (newPwd.length < 4) {
      errEl.textContent = "La nueva contraseña debe tener al menos 4 caracteres.";
      return;
    }
    if (newPwd !== confirmPwd) {
      errEl.textContent = "Las contraseñas nuevas no coinciden.";
      return;
    }

    const rpcChanged = await sbRpc("desafio_gym_change_password", {
      p_username: session.username,
      p_old_password: currentPwd,
      p_new_password: newPwd
    });

    if (rpcChanged === false) {
      errEl.textContent = "La contraseña actual no coincide.";
      return;
    }

    const userObj = users.find((u) => u.username === session.username && u.role === session.role);
    if (rpcChanged === null) {
      if (!userObj || userObj.password !== currentPwd) {
        errEl.textContent = "La contraseña actual no coincide.";
        return;
      }
      sbPatch(SB_TABLES.users, `username=eq.${encodeURIComponent(userObj.username)}`, { password: newPwd });
    }
    if (userObj) {
      userObj.password = newPwd;
      saveUsers();
    }
    closeModal("modal-change-pwd");
    renderAll();
    showToast("¡Contraseña actualizada correctamente!");
  });

  document.getElementById("btn-logout").addEventListener("click", () => {
    clearSession();
    showAuthScreen();
  });

  let studentMetaSyncTimer = null;

  function syncSelectedStudentUserMeta() {
    if (!selectedStudentUsername) return;
    const student = users.find((u) => u.username === selectedStudentUsername && u.role === "alumno");
    if (!student) return;
    student.fullName = routine.studentName || student.fullName;
    student.phone = routine.studentPhone || "";
    student.goal = routine.goal || student.goal;
    saveUsers();
    renderStudentsList();
    clearTimeout(studentMetaSyncTimer);
    studentMetaSyncTimer = setTimeout(() => {
      sbRpc("desafio_gym_upsert_user", {
        p_username: student.username,
        p_password: "",
        p_role: student.role,
        p_full_name: student.fullName || "",
        p_dni: student.dni || "",
        p_phone: student.phone || "",
        p_goal: student.goal || ""
      }).then((okRpc) => {
        if (okRpc === null) {
          sbUpsert(SB_TABLES.users, [userToDb(student)], "username");
        }
      });
    }, 500);
  }

  inputStudentName.addEventListener("input", (e) => {
    routine.studentName = e.target.value;
    saveRoutine();
    syncSelectedStudentUserMeta();
  });
  inputStudentPhone.addEventListener("input", (e) => {
    routine.studentPhone = e.target.value;
    saveRoutine();
    syncSelectedStudentUserMeta();
  });
  inputGoal.addEventListener("change", (e) => {
    routine.goal = e.target.value;
    updateEvolutionLabelsForGoal(routine.goal);
    saveRoutine();
    syncSelectedStudentUserMeta();
    const profeSummary = document.getElementById("profe-weight-summary");
    if (profeSummary) {
      const html = buildWeightPillsHtml(routine);
      profeSummary.innerHTML = html;
      profeSummary.style.display = html ? "flex" : "none";
    }
  });
  if (inputCoachName) {
    inputCoachName.addEventListener("input", (e) => {
      routine.coachName = e.target.value;
      saveRoutine();
    });
  }
  const toggleShowEvolution = document.getElementById("toggle-show-evolution");
  if (toggleShowEvolution) {
    toggleShowEvolution.addEventListener("change", (e) => {
      routine.showEvolution = e.target.checked;
      saveRoutine();
      renderStudentView();
      showToast(routine.showEvolution ? "El alumno ahora ve su evolución" : "Evolución oculta para el alumno");
    });
  }

  function handleWeightInputChange() {
    if (inputInitialWeight) routine.initialWeight = inputInitialWeight.value.trim();
    if (inputCurrentWeight) routine.currentWeight = inputCurrentWeight.value.trim();
    if (inputTargetWeight) routine.targetWeight = inputTargetWeight.value.trim();
    routine.weightUpdatedAt = new Date().toISOString();
    saveRoutine();
    const profeSummary = document.getElementById("profe-weight-summary");
    if (profeSummary) {
      const html = buildWeightPillsHtml(routine);
      profeSummary.innerHTML = html;
      profeSummary.style.display = html ? "flex" : "none";
    }
  }
  if (inputInitialWeight) inputInitialWeight.addEventListener("input", handleWeightInputChange);
  if (inputCurrentWeight) inputCurrentWeight.addEventListener("input", handleWeightInputChange);
  if (inputTargetWeight) inputTargetWeight.addEventListener("input", handleWeightInputChange);

  const profeWorkspaceEl = document.getElementById("profe-student-workspace");
  if (profeWorkspaceEl) {
    profeWorkspaceEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") {
        e.preventDefault();
        e.target.blur();
      }
    });
  }

  document.addEventListener("touchstart", (e) => {
    const active = document.activeElement;
    if (!active) return;
    const isField = active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT";
    if (isField && !e.target.closest("input, textarea, select, button, label")) {
      active.blur();
    }
  }, { passive: true });
  inputDayLabel.addEventListener("input", (e) => {
    if (routine.days[activeDayIndex]) {
      routine.days[activeDayIndex].label = e.target.value;
      saveRoutine();
    }
  });

  inputSearchEx.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderLibrary();
  });

  document.getElementById("muscle-filter-chips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-muscle]");
    if (!btn) return;
    activeMuscleFilter = btn.dataset.muscle;
    document.querySelectorAll("#muscle-filter-chips .chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    renderLibrary();
  });

  document.addEventListener("click", (e) => {
    const finishPresentBtn = e.target.closest("[data-finish-present]");
    if (finishPresentBtn) {
      togglePresentStudent(finishPresentBtn.dataset.finishPresent, true);
      return;
    }

    const cancelPresentBtn = e.target.closest("[data-cancel-present]");
    if (cancelPresentBtn) {
      togglePresentStudent(cancelPresentBtn.dataset.cancelPresent, false);
      return;
    }

    const togglePresentBtn = e.target.closest("[data-toggle-present]");
    if (togglePresentBtn) {
      togglePresentStudent(togglePresentBtn.dataset.togglePresent, false);
      return;
    }

    const expandPresentBtn = e.target.closest("[data-expand-present]");
    if (expandPresentBtn) {
      const uname = expandPresentBtn.dataset.expandPresent;
      expandedPresentUsername = expandedPresentUsername === uname ? "" : uname;
      expandedPresentDayIdx = 0;
      renderProfeAhoraView();
      return;
    }

    const ahoraDayBtn = e.target.closest("[data-ahora-day-idx]");
    if (ahoraDayBtn) {
      expandedPresentDayIdx = Number(ahoraDayBtn.dataset.ahoraDayIdx) || 0;
      renderProfeAhoraView();
      return;
    }

    const deleteUserBtn = e.target.closest("[data-delete-user]");
    if (deleteUserBtn) {
      deleteUserAccount(deleteUserBtn.dataset.deleteUser, deleteUserBtn.dataset.deleteRole);
      return;
    }

    const resetPwdBtn = e.target.closest("[data-reset-pwd]");
    if (resetPwdBtn) {
      resetUserPasswordToDni(resetPwdBtn.dataset.resetPwd, resetPwdBtn.dataset.resetRole);
      return;
    }

    const editExBtn = e.target.closest("[data-edit-ex]");
    if (editExBtn) {
      openExerciseModal(editExBtn.dataset.editEx);
      return;
    }

    const deleteExBtn = e.target.closest("[data-delete-ex]");
    if (deleteExBtn) {
      deleteExerciseFromLibrary(deleteExBtn.dataset.deleteEx);
      return;
    }

    const dismissNotifBtn = e.target.closest("[data-dismiss-notif]");
    if (dismissNotifBtn) {
      if (appSettings.activeNotification && appSettings.activeNotification.id) {
        localStorage.setItem(DISMISSED_NOTIF_KEY, appSettings.activeNotification.id);
      }
      renderNotifications();
      return;
    }

    const pwdBtn = e.target.closest("[data-toggle-pwd]");
    if (pwdBtn) {
      const targetInput = document.getElementById(pwdBtn.dataset.togglePwd);
      if (targetInput) {
        const show = targetInput.type === "password";
        targetInput.type = show ? "text" : "password";
        pwdBtn.classList.toggle("is-visible", show);
      }
      return;
    }

    const addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      const ex = getExerciseById(addBtn.dataset.add);
      routine.days[activeDayIndex].items.push(
        makeRoutineItem(ex.id, ex.defaultSets, ex.defaultReps, ex.defaultRest, "")
      );
      saveRoutine();
      renderAll();
      showToast(`Sumado: ${ex.name}`);
      return;
    }

    const removeBtn = e.target.closest("[data-remove]");
    if (removeBtn) {
      const uid = removeBtn.dataset.remove;
      routine.days[activeDayIndex].items = routine.days[activeDayIndex].items.filter((i) => i.uid !== uid);
      saveRoutine();
      renderAll();
      return;
    }

    const videoBtn = e.target.closest("[data-video]");
    if (videoBtn) {
      openVideoModal(videoBtn.dataset.video);
      return;
    }

    const dayBtn = e.target.closest("[data-day-idx]");
    if (dayBtn) {
      activeDayIndex = Number(dayBtn.dataset.dayIdx) || 0;
      localStorage.setItem(ACTIVE_DAY_KEY, String(activeDayIndex));
      renderAll();
      return;
    }

    const toggleBtn = e.target.closest("[data-toggle-done]");
    if (toggleBtn) {
      const uid = toggleBtn.dataset.toggleDone;
      const item = routine.days[activeDayIndex].items.find((i) => i.uid === uid);
      if (item) {
        item.done = !item.done;
        saveRoutine();
        renderStudentView();
      }
      return;
    }

    const selectStudentBtn = e.target.closest("[data-select-student]");
    if (selectStudentBtn) {
      pushAppHistoryState();
      profeHasSelectedStudent = true;
      localStorage.setItem(PROFE_EDITING_KEY, selectStudentBtn.dataset.selectStudent);
      selectStudentForBuilder(selectStudentBtn.dataset.selectStudent);
      renderAll();
      const ws = document.getElementById("profe-student-workspace");
      if (ws) ws.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast(`Editando rutina y datos de ${routine.studentName}`);
      return;
    }

    const toggleAdminStuBtn = e.target.closest("[data-toggle-admin-student]");
    if (toggleAdminStuBtn && !e.target.closest("button, a, input, label")) {
      const uname = toggleAdminStuBtn.dataset.toggleAdminStudent;
      expandedAdminStudent = expandedAdminStudent === uname ? "" : uname;
      renderAdminView();
      return;
    }

    const highlightStudentCard = e.target.closest("[data-highlight-student]");
    if (highlightStudentCard && !e.target.closest("button, a, input, label")) {
      selectedStudentUsername = highlightStudentCard.dataset.highlightStudent;
      renderStudentsList();
      return;
    }

    const closeBtn = e.target.closest("[data-close]");
    if (closeBtn) {
      closeModal(closeBtn.dataset.close);
    }
  });

  builderList.addEventListener("input", (e) => {
    const field = e.target.dataset.field;
    const uid = e.target.dataset.uid;
    if (!field || !uid) return;
    const item = routine.days[activeDayIndex].items.find((i) => i.uid === uid);
    if (item) {
      item[field] = e.target.value;
      saveRoutine();
    }
  });

  document.getElementById("btn-add-day").addEventListener("click", () => {
    if (routine.days.length >= 6) {
      showToast("Máximo 6 días por semana");
      return;
    }
    const nextNum = routine.days.length + 1;
    routine.days.push({
      id: `day-${nextNum}`,
      label: `Día ${nextNum} de la semana · Entrenamiento`,
      items: []
    });
    activeDayIndex = routine.days.length - 1;
    localStorage.setItem(ACTIVE_DAY_KEY, String(activeDayIndex));
    saveRoutine();
    renderAll();
    showToast(`Día ${nextNum} de la semana agregado`);
  });

  const btnRemoveDay = document.getElementById("btn-remove-day");
  if (btnRemoveDay) {
    btnRemoveDay.addEventListener("click", () => {
      if (!routine || !Array.isArray(routine.days) || routine.days.length <= 1) {
        showToast("Debe quedar al menos 1 día en la rutina");
        return;
      }
      const currentDay = routine.days[activeDayIndex];
      const dayLabel = (currentDay && currentDay.label) || `Día ${activeDayIndex + 1} de la semana`;
      const hasExercises = Boolean(currentDay && Array.isArray(currentDay.items) && currentDay.items.length > 0);
      if (hasExercises && !window.confirm(`¿Seguro que querés eliminar "${dayLabel}"?`)) return;
      routine.days.splice(activeDayIndex, 1);
      activeDayIndex = Math.max(0, Math.min(activeDayIndex, routine.days.length - 1));
      localStorage.setItem(ACTIVE_DAY_KEY, String(activeDayIndex));
      saveRoutine();
      renderAll();
      showToast("Día eliminado de la rutina");
    });
  }

  const adminSearchInput = document.getElementById("admin-search-student");
  if (adminSearchInput) {
    adminSearchInput.addEventListener("input", (e) => {
      adminStudentSearch = e.target.value;
      renderAdminView();
    });
  }

  const profeSearchInput = document.getElementById("profe-search-student");
  if (profeSearchInput) {
    profeSearchInput.addEventListener("input", (e) => {
      profeStudentSearch = e.target.value;
      renderStudentsList();
    });
  }

  const profeAhoraSearchInput = document.getElementById("profe-ahora-search");
  if (profeAhoraSearchInput) {
    profeAhoraSearchInput.addEventListener("input", (e) => {
      profeAhoraSearch = e.target.value;
      renderProfeAhoraView();
    });
  }

  const toggleCuotaAlert = document.getElementById("toggle-admin-cuota-alert");
  if (toggleCuotaAlert) {
    toggleCuotaAlert.addEventListener("change", (e) => {
      appSettings.cuotaAlertEnabled = e.target.checked;
      saveAppSettings();
      sbUpsert(
        SB_TABLES.routines,
        [
          {
            student_username: SETTINGS_DOC_ID,
            routine_data: appSettings,
            updated_at: new Date().toISOString()
          }
        ],
        "student_username"
      );
      renderAll();
      showToast(appSettings.cuotaAlertEnabled ? "Alerta de cuota activada" : "Alerta de cuota desactivada");
    });
  }

  const btnStudentMpPay = document.getElementById("btn-student-mp-pay");
  if (btnStudentMpPay) {
    btnStudentMpPay.addEventListener("click", (e) => {
      if (!appSettings.mpLink) {
        e.preventDefault();
        showToast("El administrador aún no cargó el link de Mercado Pago");
      }
    });
  }

  const btnSaveMpLink = document.getElementById("btn-save-mp-link");
  if (btnSaveMpLink) {
    btnSaveMpLink.addEventListener("click", () => {
      const inputEl = document.getElementById("admin-mp-link");
      appSettings.mpLink = inputEl ? inputEl.value.trim() : "";
      saveAppSettings();
      sbUpsert(
        SB_TABLES.routines,
        [
          {
            student_username: SETTINGS_DOC_ID,
            routine_data: appSettings,
            updated_at: new Date().toISOString()
          }
        ],
        "student_username"
      );
      renderAll();
      showToast(appSettings.mpLink ? "Link de Mercado Pago guardado" : "Link de Mercado Pago eliminado");
    });
  }

  const btnUserMenu = document.getElementById("btn-user-menu");
  const userDrawer = document.getElementById("user-nav-drawer");
  function closeUserDrawer() {
    if (userDrawer) userDrawer.classList.remove("open");
    if (btnUserMenu) {
      btnUserMenu.classList.remove("open");
      btnUserMenu.setAttribute("aria-expanded", "false");
    }
  }
  if (btnUserMenu && userDrawer) {
    btnUserMenu.addEventListener("click", () => {
      const isOpen = userDrawer.classList.toggle("open");
      btnUserMenu.classList.toggle("open", isOpen);
      btnUserMenu.setAttribute("aria-expanded", String(isOpen));
    });
    userDrawer.addEventListener("click", (e) => {
      const adminItem = e.target.closest("[data-admin-section]");
      if (adminItem) {
        if (adminItem.dataset.adminSection !== activeAdminSection) pushAppHistoryState();
        activeAdminSection = adminItem.dataset.adminSection;
        localStorage.setItem(ADMIN_SECTION_KEY, activeAdminSection);
        closeUserDrawer();
        renderAdminView();
        return;
      }
      const profeItem = e.target.closest("[data-profe-section]");
      if (profeItem) {
        if (profeItem.dataset.profeSection !== activeProfeSection) pushAppHistoryState();
        activeProfeSection = profeItem.dataset.profeSection;
        localStorage.setItem(PROFE_SECTION_KEY, activeProfeSection);
        profeHasSelectedStudent = false;
        localStorage.removeItem(PROFE_EDITING_KEY);
        closeUserDrawer();
        renderAll();
        return;
      }
      if (e.target.closest("#btn-open-change-pwd") || e.target.closest("#btn-logout")) {
        closeUserDrawer();
      }
    });
  }

  function exportAsistenciaCuotasExcel() {
    const monthKey = selectedCuotasMonth || getCurrentMonthKey();
    const todayKey = getTodayDateKey();
    const dailyMap = appSettings.dailyStats && typeof appSettings.dailyStats === "object" ? appSettings.dailyStats : {};
    const todayProfeSet = new Set(Array.isArray(dailyMap[todayKey]) ? dailyMap[todayKey] : []);
    const allAlumnos = users.filter((u) => u.role === "alumno");

    const escCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const header = [
      "Nombre y Apellido",
      "DNI",
      "Objetivo",
      `Cuota ${formatMonthLabel(monthKey)}`,
      "Fecha de Pago",
      "Asistencias en el Mes",
      "Entrenó Hoy",
      "Pagos Históricos Totales"
    ];
    const lines = [header.map(escCsv).join(";")];

    allAlumnos.forEach((a) => {
      const r = routinesByStudent[a.username];
      const history = getStudentPaymentHistory(a.username);
      const record = history.find((h) => h.month === monthKey);
      const stuDates = r && Array.isArray(r.attendanceDates) ? r.attendanceDates : [];
      const profeMonthDays = Object.keys(dailyMap).filter(
        (d) => d.startsWith(monthKey) && Array.isArray(dailyMap[d]) && dailyMap[d].includes(a.username)
      );
      const mergedMonthSet = new Set([
        ...stuDates.filter((d) => typeof d === "string" && d.startsWith(monthKey)),
        ...profeMonthDays
      ]);
      const trainedToday = stuDates.includes(todayKey) || todayProfeSet.has(a.username);

      lines.push(
        [
          a.fullName || a.username,
          a.username,
          a.goal || "Personalizado",
          record ? "Pagada" : "Pendiente",
          record && record.paidAt ? formatShortDate(record.paidAt) : "",
          mergedMonthSet.size,
          trainedToday ? "Sí" : "No",
          history.length
        ]
          .map(escCsv)
          .join(";")
      );
    });

    const csvContent = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `desafio_gimnasio_asistencia_cuotas_${monthKey}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Planilla Excel (${monthKey}) descargada`);
  }

  const adminAcTabsEl = document.getElementById("admin-ac-tabs");
  if (adminAcTabsEl) {
    adminAcTabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ac-tab]");
      if (!btn) return;
      activeAcTab = btn.dataset.acTab;
      renderAdminView();
    });
  }

  const adminAcSearchEl = document.getElementById("admin-ac-search");
  if (adminAcSearchEl) {
    adminAcSearchEl.addEventListener("input", (e) => {
      adminAcSearch = e.target.value;
      renderAdminView();
    });
  }

  const btnAdminExportExcel = document.getElementById("btn-admin-export-excel");
  if (btnAdminExportExcel) {
    btnAdminExportExcel.addEventListener("click", exportAsistenciaCuotasExcel);
  }

  const adminStatsDateInput = document.getElementById("admin-stats-date");
  if (adminStatsDateInput) {
    adminStatsDateInput.addEventListener("change", (e) => {
      selectedStatsDate = e.target.value || getTodayDateKey();
      renderAdminView();
    });
  }

  const adminCuotasMonthInput = document.getElementById("admin-cuotas-month");
  if (adminCuotasMonthInput) {
    adminCuotasMonthInput.addEventListener("change", (e) => {
      selectedCuotasMonth = e.target.value || getCurrentMonthKey();
      renderAdminView();
    });
  }

  document.addEventListener("change", (e) => {
    const paidMonthInput = e.target.closest("[data-toggle-paid-month]");
    if (paidMonthInput) {
      const username = paidMonthInput.dataset.togglePaidMonth;
      const monthKey = paidMonthInput.dataset.monthKey || getCurrentMonthKey();
      setStudentPaidForMonth(username, monthKey, paidMonthInput.checked);
      renderAll();
      showToast(
        paidMonthInput.checked
          ? `Pago de ${formatMonthLabel(monthKey)} registrado`
          : `Pago de ${formatMonthLabel(monthKey)} quitado`
      );
      return;
    }

    const paidInput = e.target.closest("[data-toggle-paid]");
    if (paidInput) {
      const username = paidInput.dataset.togglePaid;
      setStudentPaidCurrentMonth(username, paidInput.checked);
      renderAll();
      showToast(paidInput.checked ? "Cuota marcada como pagada" : "Cuota marcada como pendiente");
    }
  });

  const studentCuotaPaidCheck = document.getElementById("student-cuota-paid-check");
  if (studentCuotaPaidCheck) {
    studentCuotaPaidCheck.addEventListener("change", (e) => {
      if (session && session.role === "alumno") {
        setStudentPaidCurrentMonth(session.username, e.target.checked);
        renderAll();
        showToast(e.target.checked ? "¡Pago de cuota registrado!" : "Cuota marcada como pendiente");
      }
    });
  }

  const btnStudentCheckin = document.getElementById("btn-student-checkin");
  if (btnStudentCheckin) {
    btnStudentCheckin.addEventListener("click", () => {
      if (!Array.isArray(routine.attendanceDates)) routine.attendanceDates = [];
      const todayKey = getTodayDateKey();
      if (!routine.attendanceDates.includes(todayKey)) {
        routine.attendanceDates.push(todayKey);
        saveRoutine();
        renderStudentView();
        showToast("¡Asistencia de hoy registrada!");
      }
    });
  }

  const btnOpenPickEx = document.getElementById("btn-open-pick-ex");
  if (btnOpenPickEx) {
    btnOpenPickEx.addEventListener("click", () => {
      renderPickExList();
      const modal = document.getElementById("modal-pick-ex");
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    });
  }

  const pickExSearchEl = document.getElementById("pick-ex-search");
  if (pickExSearchEl) {
    pickExSearchEl.addEventListener("input", (e) => {
      pickExQuery = e.target.value;
      renderPickExList();
    });
  }

  const pickExChipsEl = document.getElementById("pick-ex-chips");
  if (pickExChipsEl) {
    pickExChipsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pick-muscle]");
      if (!btn) return;
      pickExMuscle = btn.dataset.pickMuscle;
      pickExChipsEl.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      renderPickExList();
    });
  }

  function openNewStudentModal() {
    document.getElementById("new-student-error").textContent = "";
    const modal = document.getElementById("modal-new-student");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  document.getElementById("btn-open-new-student").addEventListener("click", openNewStudentModal);
  document.getElementById("btn-admin-open-new-student").addEventListener("click", openNewStudentModal);

  document.getElementById("btn-open-new-profe").addEventListener("click", () => {
    document.getElementById("new-profe-error").textContent = "";
    const modal = document.getElementById("modal-new-profe");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });

  document.getElementById("form-new-profe").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fullName = document.getElementById("new-profe-fullname").value.trim();
    const dni = document.getElementById("new-profe-dni").value.replace(/\D/g, "");
    const errEl = document.getElementById("new-profe-error");

    if (!fullName || !dni) {
      errEl.textContent = "Completá nombre y número de DNI.";
      return;
    }
    if (users.some((u) => u.username === dni)) {
      errEl.textContent = "Ya existe una cuenta registrada con ese DNI.";
      return;
    }

    const newProfe = { username: dni, password: dni, role: "profe", fullName, dni, phone: "", goal: "" };
    users.push(newProfe);
    saveUsers();
    const okRpc = await sbRpc("desafio_gym_upsert_user", {
      p_username: newProfe.username,
      p_password: newProfe.password,
      p_role: newProfe.role,
      p_full_name: newProfe.fullName,
      p_dni: newProfe.dni,
      p_phone: "",
      p_goal: ""
    });
    if (okRpc === null) {
      await sbUpsert(SB_TABLES.users, [userToDb(newProfe)], "username");
    }
    e.target.reset();
    closeModal("modal-new-profe");
    renderAll();
    showToast(`Profesor ${fullName} creado (Usuario/Clave: ${dni})`);
  });

  document.getElementById("form-new-student").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fullName = document.getElementById("new-student-fullname").value.trim();
    const dni = document.getElementById("new-student-dni").value.replace(/\D/g, "");
    const phone = document.getElementById("new-student-phone").value.trim();
    const goal = document.getElementById("new-student-goal").value;
    const errEl = document.getElementById("new-student-error");

    if (!fullName || !dni) {
      errEl.textContent = "Completá nombre y número de DNI.";
      return;
    }
    if (users.some((u) => u.username === dni)) {
      errEl.textContent = "Ya existe una cuenta registrada con ese DNI.";
      return;
    }

    const newStudent = { username: dni, password: dni, role: "alumno", fullName, dni, phone, goal };
    users.push(newStudent);
    saveUsers();
    const okRpc = await sbRpc("desafio_gym_upsert_user", {
      p_username: newStudent.username,
      p_password: newStudent.password,
      p_role: newStudent.role,
      p_full_name: newStudent.fullName,
      p_dni: newStudent.dni,
      p_phone: newStudent.phone,
      p_goal: newStudent.goal
    });
    if (okRpc === null) {
      await sbUpsert(SB_TABLES.users, [userToDb(newStudent)], "username");
    }

    const newRoutine = createDefaultRoutine();
    newRoutine.studentName = fullName;
    newRoutine.studentPhone = phone;
    newRoutine.goal = goal;
    newRoutine.coachName = (session && session.fullName) || "Staff Desafío";
    routinesByStudent[dni] = newRoutine;
    saveRoutinesMap();
    sbUpsert(
      SB_TABLES.routines,
      [{ student_username: dni, routine_data: newRoutine, updated_at: new Date().toISOString() }],
      "student_username"
    );

    selectStudentForBuilder(dni);
    e.target.reset();
    closeModal("modal-new-student");
    renderAll();
    showToast(`Alumno ${fullName} creado (Usuario/Clave: ${dni})`);
  });

  function openExerciseModal(exId) {
    const titleEl = document.getElementById("modal-custom-ex-title");
    const btnEl = document.getElementById("btn-custom-ex-submit");
    const formEl = document.getElementById("form-custom-ex");
    if (exId) {
      const ex = getExerciseById(exId);
      editingExerciseId = ex.id;
      if (titleEl) titleEl.textContent = "Editar Ejercicio";
      if (btnEl) btnEl.textContent = "Guardar cambios";
      document.getElementById("custom-ex-name").value = ex.name || "";
      document.getElementById("custom-ex-muscle").value = ex.muscle || "Pecho";
      document.getElementById("custom-ex-video").value = ex.videoUrl || "";
      document.getElementById("custom-ex-tips").value = ex.tips || "";
    } else {
      editingExerciseId = null;
      if (titleEl) titleEl.textContent = "Agregar Ejercicio";
      if (btnEl) btnEl.textContent = "Guardar ejercicio";
      if (formEl) formEl.reset();
    }
    const modal = document.getElementById("modal-custom-ex");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  const btnProfeBackStudents = document.getElementById("btn-profe-back-students");
  if (btnProfeBackStudents) {
    btnProfeBackStudents.addEventListener("click", () => {
      profeHasSelectedStudent = false;
      localStorage.removeItem(PROFE_EDITING_KEY);
      renderAll();
    });
  }

  const btnProfeDeleteSelected = document.getElementById("btn-profe-delete-selected");
  if (btnProfeDeleteSelected) {
    btnProfeDeleteSelected.addEventListener("click", () => {
      if (selectedStudentUsername) {
        deleteUserAccount(selectedStudentUsername, "alumno");
      }
    });
  }

  document.getElementById("btn-open-custom-ex").addEventListener("click", () => {
    openExerciseModal(null);
  });

  document.getElementById("form-custom-ex").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("custom-ex-name").value.trim();
    const muscle = document.getElementById("custom-ex-muscle").value;
    const videoUrl = document.getElementById("custom-ex-video").value.trim();
    const tips = document.getElementById("custom-ex-tips").value.trim();
    if (!name) return;

    if (editingExerciseId) {
      const baseEx = getExerciseById(editingExerciseId);
      const updatedEx = {
        id: editingExerciseId,
        name,
        muscle,
        videoUrl,
        tips: tips || "Consultá la técnica con tu profe.",
        defaultSets: baseEx.defaultSets || "3",
        defaultReps: baseEx.defaultReps || "10-12",
        defaultRest: baseEx.defaultRest || "60s"
      };
      const existingIdx = customExercises.findIndex((c) => c.id === editingExerciseId);
      if (existingIdx >= 0) {
        customExercises[existingIdx] = updatedEx;
      } else {
        customExercises.push(updatedEx);
      }
      saveCustomExercises();
      sbUpsert(SB_TABLES.customExercises, [customExToDb(updatedEx)], "id");
      editingExerciseId = null;
      e.target.reset();
      closeModal("modal-custom-ex");
      renderAll();
      showToast(`Ejercicio "${name}" actualizado`);
      return;
    }

    const newEx = {
      id: "custom-" + Date.now(),
      name,
      muscle,
      videoUrl,
      tips: tips || "Consultá la técnica con tu profe.",
      defaultSets: "3",
      defaultReps: "10-12",
      defaultRest: "60s"
    };

    customExercises.push(newEx);
    saveCustomExercises();
    sbUpsert(SB_TABLES.customExercises, [customExToDb(newEx)], "id");
    if (profeHasSelectedStudent && routine && routine.days[activeDayIndex]) {
      routine.days[activeDayIndex].items.push(
        makeRoutineItem(newEx.id, newEx.defaultSets, newEx.defaultReps, newEx.defaultRest, "")
      );
      saveRoutine();
    }
    e.target.reset();
    closeModal("modal-custom-ex");
    renderAll();
    showToast(`Ejercicio "${name}" agregado a la biblioteca`);
  });

  // Timer events
  document.querySelectorAll(".timer-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        document.getElementById("btn-timer-toggle").textContent = "Iniciar";
      }
      timerSeconds = Number(chip.dataset.sec) || 60;
      updateTimerDisplay();
    });
  });

  document.getElementById("btn-timer-toggle").addEventListener("click", toggleTimer);

  window.addEventListener("resize", updateStickyBannerOffset);

  let lastNotifTargetId = "admin-notif-message";
  const notifTitleInput = document.getElementById("admin-notif-title");
  const notifMsgInput = document.getElementById("admin-notif-message");
  if (notifTitleInput) {
    notifTitleInput.addEventListener("focus", () => {
      lastNotifTargetId = "admin-notif-title";
    });
  }
  if (notifMsgInput) {
    notifMsgInput.addEventListener("focus", () => {
      lastNotifTargetId = "admin-notif-message";
    });
  }

  const emojiPickerEl = document.getElementById("admin-emoji-picker");
  if (emojiPickerEl) {
    emojiPickerEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add-emoji]");
      const targetEl = document.getElementById(lastNotifTargetId) || notifMsgInput;
      if (!btn || !targetEl) return;
      const emoji = btn.dataset.addEmoji;
      const start = targetEl.selectionStart ?? targetEl.value.length;
      const end = targetEl.selectionEnd ?? targetEl.value.length;
      targetEl.value = targetEl.value.slice(0, start) + emoji + " " + targetEl.value.slice(end);
      targetEl.focus();
    });
  }

  const btnPublishNotif = document.getElementById("btn-admin-publish-notif");
  if (btnPublishNotif) {
    btnPublishNotif.addEventListener("click", () => {
      const titleEl = document.getElementById("admin-notif-title");
      const msgEl = document.getElementById("admin-notif-message");
      const title = titleEl ? titleEl.value.trim() : "";
      const message = msgEl ? msgEl.value.trim() : "";
      if (!message) {
        showToast("Escribí un mensaje para publicar la notificación");
        return;
      }
      appSettings.activeNotification = {
        id: "notif-" + Date.now(),
        title: title || "Aviso de Desafío Gimnasio",
        message,
        createdAt: new Date().toISOString()
      };
      saveAppSettings();
      sbUpsert(
        SB_TABLES.routines,
        [
          {
            student_username: SETTINGS_DOC_ID,
            routine_data: appSettings,
            updated_at: new Date().toISOString()
          }
        ],
        "student_username"
      );
      renderAll();
      showToast("Notificación publicada para los alumnos");
    });
  }

  const btnClearNotif = document.getElementById("btn-admin-clear-notif");
  if (btnClearNotif) {
    btnClearNotif.addEventListener("click", () => {
      appSettings.activeNotification = null;
      saveAppSettings();
      sbUpsert(
        SB_TABLES.routines,
        [
          {
            student_username: SETTINGS_DOC_ID,
            routine_data: appSettings,
            updated_at: new Date().toISOString()
          }
        ],
        "student_username"
      );
      renderAll();
      showToast("Aviso activo quitado");
    });
  }

  const btnEnablePhoneNotifs = document.getElementById("btn-enable-phone-notifs");
  if (btnEnablePhoneNotifs) {
    btnEnablePhoneNotifs.addEventListener("click", async () => {
      if (!("Notification" in window)) return;
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        localStorage.removeItem(LAST_PUSHED_NOTIF_KEY);
        renderNotifications();
        showToast("¡Alertas del teléfono activadas!");
      }
    });
  }

  function dismissStudentNotifModal() {
    if (appSettings.activeNotification && appSettings.activeNotification.id) {
      localStorage.setItem(DISMISSED_NOTIF_KEY, appSettings.activeNotification.id);
    }
    closeModal("modal-student-notif");
  }

  const btnCloseStudentNotif = document.getElementById("btn-close-student-notif");
  if (btnCloseStudentNotif) btnCloseStudentNotif.addEventListener("click", dismissStudentNotifModal);

  const btnCloseStudentNotifX = document.getElementById("btn-close-student-notif-x");
  if (btnCloseStudentNotifX) btnCloseStudentNotifX.addEventListener("click", dismissStudentNotifModal);

  // PWA Install & Service Worker
  let deferredInstallPrompt = null;
  const btnInstallPwa = document.getElementById("btn-install-pwa");
  const isStandalonePwa =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  if (btnInstallPwa && isStandalonePwa) {
    btnInstallPwa.style.display = "none";
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (btnInstallPwa && !isStandalonePwa) {
      btnInstallPwa.style.display = "inline-flex";
    }
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (btnInstallPwa) btnInstallPwa.style.display = "none";
    showToast("¡App instalada correctamente!");
  });

  if (btnInstallPwa) {
    btnInstallPwa.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === "accepted") {
          btnInstallPwa.style.display = "none";
        }
        return;
      }
      const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
      if (isIos) {
        window.alert("Para instalar en iPhone: tocá el botón Compartir (cuadrado con flecha ↑) y elegí 'Agregar a inicio'.");
      } else {
        showToast("Tocá el menú (⋮) del navegador y elegí 'Instalar aplicación' o 'Agregar a pantalla principal'.");
      }
    });
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  const btnAdminCopyInstall = document.getElementById("btn-admin-copy-install-link");
  if (btnAdminCopyInstall) {
    btnAdminCopyInstall.addEventListener("click", async () => {
      const base = window.location.href.split("#")[0].split("?")[0];
      const installUrl = `${base}?instalar=1`;
      try {
        await navigator.clipboard.writeText(installUrl);
        showToast("Link de instalación copiado");
      } catch {
        window.prompt("Copiá este link de instalación:", installUrl);
      }
    });
  }

  const btnPromoInstallNow = document.getElementById("btn-promo-install-now");
  if (btnPromoInstallNow) {
    btnPromoInstallNow.addEventListener("click", () => {
      if (btnInstallPwa) btnInstallPwa.click();
    });
  }

  if (!isStandalonePwa && new URLSearchParams(window.location.search).get("instalar") === "1") {
    const promoModal = document.getElementById("modal-install-promo");
    if (promoModal) {
      promoModal.classList.add("open");
      promoModal.setAttribute("aria-hidden", "false");
    }
  }

  function pushAppHistoryState() {
    try {
      history.pushState({ appNav: true }, "");
    } catch {
      // ignore
    }
  }

  // Inicializar un estado base para que el botón Atrás del celular navegue dentro de la app
  try {
    if (!history.state || !history.state.appBase) {
      history.replaceState({ appBase: true }, "");
    }
  } catch {
    // ignore
  }

  window.addEventListener("popstate", () => {
    const openModals = Array.from(document.querySelectorAll(".modal-backdrop.open")).filter(
      (m) => m.id !== "modal-install-promo"
    );
    if (openModals.length > 0) {
      const topModal = openModals[openModals.length - 1];
      closeModal(topModal.id);
      return;
    }
    if (authScreen.classList.contains("active") && authStepForm.classList.contains("active")) {
      authStepForm.classList.remove("active");
      authStepRole.classList.add("active");
      authError.textContent = "";
      return;
    }
    if (session && session.role === "profe") {
      if (profeHasSelectedStudent) {
        profeHasSelectedStudent = false;
        localStorage.removeItem(PROFE_EDITING_KEY);
        renderAll();
        return;
      }
      if (activeProfeSection !== "alumnos") {
        activeProfeSection = "alumnos";
        localStorage.setItem(PROFE_SECTION_KEY, "alumnos");
        renderAll();
        return;
      }
    }
    if (session && session.role === "admin" && activeAdminSection !== "alumnos") {
      activeAdminSection = "alumnos";
      localStorage.setItem(ADMIN_SECTION_KEY, "alumnos");
      renderAdminView();
      return;
    }
  });

  // Init & Splash Screen
  const splashEl = document.getElementById("splash-screen");
  const splashFillEl = document.getElementById("splash-progress-fill");
  let splashClosed = false;

  function hideSplashScreen() {
    if (splashClosed) return;
    splashClosed = true;
    if (splashFillEl) splashFillEl.style.width = "100%";
    setTimeout(() => {
      if (splashEl) splashEl.classList.add("is-hidden");
    }, 220);
  }

  if (splashFillEl) {
    requestAnimationFrame(() => {
      splashFillEl.style.width = "65%";
    });
  }

  updateTimerDisplay();
  renderNotifications();
  if (session) {
    enterAppWithSession(session);
  } else if (window.location.hash.startsWith("#rutina=")) {
    showAuthScreen("alumno");
  } else {
    showAuthScreen();
  }
  document.documentElement.classList.add("app-ready");
  syncAllFromSupabase().finally(hideSplashScreen);
  setTimeout(hideSplashScreen, 1300);
  setInterval(() => {
    syncRoutinesFromSupabase().then((ok) => {
      if (ok) {
        renderNotifications();
        if (session) renderAll();
      }
    });
  }, 30000);
})();
