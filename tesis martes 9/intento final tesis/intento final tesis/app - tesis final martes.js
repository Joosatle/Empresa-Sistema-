// ------------------- LÓGICA DE TEMA (CLARO/OSCURO) -------------------
        
const THEME_KEY = 'arcis-theme-preference';
const body = document.body;

function toggleTheme() {
    const isDarkMode = body.classList.toggle('dark-mode');
    localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light');
    updateThemeButton(isDarkMode);
}

function updateThemeButton(isDarkMode) {
    const button = document.getElementById('theme-toggle');
    if (button) {
        if (isDarkMode) {
            button.innerHTML = '<i class="fas fa-moon"></i> Modo Oscuro';
        } else {
            button.innerHTML = '<i class="fas fa-sun"></i> Modo Claro';
        }
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const isDarkMode = savedTheme === 'dark';
    
    if (isDarkMode) {
        body.classList.add('dark-mode');
    }
    updateThemeButton(isDarkMode);
}

// ------------------- FIN LÓGICA DE TEMA -------------------


// --- LÓGICA DEL CHATBOT ---

function toggleChat() {
    const chatWidget = document.getElementById('chatbot-widget');
    chatWidget.classList.toggle('hidden');
    if (!chatWidget.classList.contains('hidden')) {
        document.getElementById('chat-input').focus();
    }
}

function appendMessage(sender, text) {
    const chatBody = document.getElementById('chat-body');
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('chat-message', `${sender}-message`);
    messageDiv.innerHTML = text;
    chatBody.appendChild(messageDiv);
    
    // Scroll al final
    chatBody.scrollTop = chatBody.scrollHeight;
}

function enviarMensajeChat() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (text === "") return;

    appendMessage('user', text);
    input.value = '';

    // Procesar y obtener respuesta del bot
    setTimeout(() => {
        const respuesta = responderChat(text);
        appendMessage('bot', respuesta);
    }, 500); 
}

function responderChat(pregunta) {
    const p = pregunta.toLowerCase();
    
    // --- RESPUESTAS ESTÁTICAS ---
    if (p.includes("hola") || p.includes("saludo")) {
        return "¡Hola! Soy el asistente de ARCIS SALUD. Puedo darte resúmenes sobre **Pacientes**, **Prestadores**, **Obras Sociales**, o el **Turnero**. ¿Qué deseas saber?";
    }
    if (p.includes("gracias") || p.includes("chau")) {
        return "¡De nada! Estoy aquí si me necesitas.";
    }

    // --- RESPUESTAS DINÁMICAS (Accediendo a las variables globales) ---
    
    if (p.includes("total") && p.includes("pacientes")) {
        const total = pacientes.length;
        const sinPrestador = pacientes.filter(p => buscarPrestadorPorPrestacion(p.prestacionAsignada) === 'Sin Prestador Activo').length;
        return `Actualmente hay **${total} pacientes** registrados. De ellos, **${sinPrestador}** figuran Sin Prestador Activo (alerta).`;
    }
    
    if (p.includes("total") && p.includes("prestadores")) {
        const habilitados = prestadores.filter(p => p.estado === 'Habilitado').length;
        const total = prestadores.length;
        return `Hay **${total} prestadores** registrados, de los cuales **${habilitados}** están Habilitados.`;
    }
    
    if (p.includes("obras sociales") || p.includes("obras")) {
        const count = obrasSocialesData.length;
        const nombres = obrasSocialesData.map(o => o.nombreCorto).join(", ");
        return `Tenemos **${count} Obras Sociales** registradas (ej: ${nombres}). Puedes ver el detalle y pacientes asignados en el módulo 'Obras Sociales'.`;
    }

    if (p.includes("turnos") || p.includes("turnero")) {
        const totalTurnos = turnos.length;
        const psiquiatras = especialistasSaludMental.filter(e => e.especialidad === 'Psiquiatría').length;
        const psicologos = especialistasSaludMental.filter(e => e.especialidad === 'Psicología').length;
        return `El sistema tiene **${totalTurnos} turnos** agendados. Contamos con ${psiquiatras} Psiquiatras y ${psicologos} Psicólogos.`;
    }

    if (p.includes("módulos") || p.includes("modulos") || p.includes("sistema")) {
        return "Los módulos principales son: **Pacientes**, **Prestadores**, **Obras Sociales**, **Equipamiento**, **Turnero Salud Mental**, **Administradores** e **Informes**.";
    }

    return "No pude encontrar una respuesta específica. Intenta preguntar sobre: 'total pacientes', 'prestadores', 'obras sociales' o 'turnos'.";
}

// ------------------- FIN LÓGICA DEL CHATBOT ---


// --- LÓGICA DE LOGIN CON PUESTO ---

function cargarRolesEnLogin() {
    const selectPuesto = document.getElementById('puestoLogin');
    if (selectPuesto) {
        // Aseguramos que solo estén los puestos únicos de los administradores
        const rolesAdministradores = [...new Set(administradores.map(a => a.puesto))]; 
        
        // Limpiar opciones existentes (excepto la primera)
        selectPuesto.innerHTML = '<option value="">Seleccionar Área/Rol...</option>';
        
        rolesAdministradores.forEach(puesto => {
            const option = document.createElement('option');
            option.value = puesto;
            option.textContent = puesto;
            selectPuesto.appendChild(option);
        });
        
        // Preseleccionar 'Gerencia Prestacional' para la simulación
        if (selectPuesto.querySelector(`option[value="Gerencia Prestacional"]`)) {
            selectPuesto.value = "Gerencia Prestacional";
        }
    }
}

// Función para simular el inicio de sesión
document.getElementById('formLogin').addEventListener('submit', function(e) {
    e.preventDefault();
    iniciarSesion();
});

function iniciarSesion() {
    const correo = document.getElementById('correo').value;
    const contraseña = document.getElementById('contraseña').value;
    const puestoSeleccionado = document.getElementById('puestoLogin').value;

    // Simulación de credenciales
    if (correo === "admin@arcis.com" && contraseña === "1234") {
        // Buscar el administrador correspondiente al correo y puesto
        const adminEncontrado = administradores.find(a => 
            a.correo === "johana.sb@arcis.com" && a.puesto === puestoSeleccionado
        );

        if (adminEncontrado) {
            // Actualizar la información del usuario en el header del dashboard
            const userInfoElement = document.querySelector('.user-info');
            if (userInfoElement) {
                userInfoElement.innerHTML = `👤 Bienvenida ${adminEncontrado.nombre} ${adminEncontrado.apellido}`;
            }

            document.getElementById('login-screen').style.display = 'none';
            document.getElementById('dashboard-screen').style.display = 'flex';
            mostrarVentana(null, 'pacientes');
            document.querySelector('.menu li:first-child').classList.add('active'); 
            
        } else {
            alert("Acceso denegado: El puesto seleccionado no coincide con este usuario de prueba (admin@arcis.com). Intente seleccionar 'Gerencia Prestacional'.");
        }
        
    } else {
        alert("Credenciales incorrectas. Use admin@arcis.com y 1234.");
    }
}

// Función para cerrar sesión
function cerrarSesion() {
    // Mostrar login
    document.getElementById('dashboard-screen').style.display = 'none';
    document.getElementById('login-screen').style.display = 'flex';

    // Limpiar campos
    document.getElementById('correo').value = "admin@arcis.com"; 
    document.getElementById('contraseña').value = "1234";
    document.getElementById('puestoLogin').value = ""; 

    // Quitar mensaje del usuario
    const userInfoElement = document.querySelector('.user-info');
    if (userInfoElement) {
        userInfoElement.innerHTML = "👤 Usuario Pendiente de Login";
    }

    // Quitar selección del menú
    document.querySelectorAll('.menu li').forEach(li => li.classList.remove('active'));
}


// ------------------- VARIABLES GLOBALES DEL DASHBOARD -------------------

// --- DATOS INICIALES (Prestadores)
let prestadores = [
    { id: 1, nombre: "Mariano", apellido: "Diaz", prestacion: "Kinesiología General: Sesión", estado: "Habilitado", 
      obrasSociales: ["OSDE", "PAMI", "I.P.S.S.T."], legajo: "Subir legajo", telefono: "3815551234", matricula: "K123" },
    { id: 2, nombre: "Juan", apellido: "Perez", prestacion: "Enfermería: Por Hora", estado: "Habilitado", 
      obrasSociales: ["OSDE", "PAMI"], legajo: "Subir legajo", telefono: "3815555678", matricula: "E456" },
    { id: 3, nombre: "Daniel", apellido: "Yolde", prestacion: "Medico Clínico: Visita", estado: "Deshabilitado", 
      obrasSociales: ["OSDE", "PAMI", "I.P.S.S.T.", "PRIS - Si.Pro.Sa."], legajo: "Subir legajo", telefono: "3815559900", matricula: "M789" }
];

// --- DATOS INICIALES (Pacientes) - ACTUALIZADO CON legajoAdjunto
let pacientes = [
    { 
        id: 101, nombre: "Sofía", apellido: "Gómez", dni: "40123456", domicilio: "Av. Belgrano 123", telefono: "3815551111", afiliado: "123456/00", obraSocial: "PAMI", infoAdicional: "Diabética", prestacionAsignada: "Enfermería: Visita",
        equipamientoAsignado: ["Cama Ortopédica", "Colchón Antiescaras", "Insumos Varios"], 
        comodatoFamiliar: "Pedro Gómez", comodatoInicio: "2024-05-01", comodatoFin: "2025-05-01", comodatoAdjunto: "comodato_101.pdf",
        legajoAdjunto: "legajo_101.pdf" 
    },
    { 
        id: 102, nombre: "Carlos", apellido: "Ruiz", dni: "25987654", domicilio: "Calle Falsa 456", telefono: "3815552222", afiliado: "987654/01", obraSocial: "OSDE", infoAdicional: "Usa oxígeno", prestacionAsignada: "Kinesiología General: Sesión",
        equipamientoAsignado: ["Silla de Ruedas"], 
        comodatoFamiliar: "Juana Ruiz", comodatoInicio: "2024-01-01", comodatoFin: "2025-03-30", comodatoAdjunto: "comodato_102.pdf",
        legajoAdjunto: "legajo_102.pdf"
    },
    { 
        id: 103, nombre: "María", apellido: "López", dni: "30543210", domicilio: "San Martín 789", telefono: "3815553333", afiliado: "112233/02", obraSocial: "Particular", infoAdicional: "Hipertensión", prestacionAsignada: "Cuidador domiciliario: Por Hora",
        equipamientoAsignado: [], // Este paciente no tiene equipamiento
        comodatoFamiliar: "", comodatoInicio: "", comodatoFin: "", comodatoAdjunto: "",
        legajoAdjunto: "" 
    },
    { 
        id: 104, nombre: "José", apellido: "Martínez", dni: "20123456", domicilio: "9 de Julio 500", telefono: "3815554444", afiliado: "445566/03", obraSocial: "I.P.S.S.T.", infoAdicional: "Fractura de cadera", prestacionAsignada: "Fonoaudiología: Sesión",
        equipamientoAsignado: ["Cama Ortopédica", "Silla de Ruedas"], 
        comodatoFamiliar: "Ana Martínez", comodatoInicio: "2025-01-15", comodatoFin: "2025-07-15", comodatoAdjunto: "comodato_104.pdf",
        legajoAdjunto: "legajo_104.pdf" 
    },
    { 
        id: 105, nombre: "Pedro", apellido: "Vera", dni: "32123456", domicilio: "Rivadavia 400", telefono: "3815554444", afiliado: "556677/04", obraSocial: "PAMI", infoAdicional: "Requiere monitoreo", prestacionAsignada: "Enfermería: Por Hora",
        equipamientoAsignado: [], 
        comodatoFamiliar: "", comodatoInicio: "", comodatoFin: "", comodatoAdjunto: "",
        legajoAdjunto: ""
    },
];

// --- DATOS INICIALES (Administradores) ---
let administradores = [
    { id: 1001, nombre: "Johana", apellido: "Satle Barreñada", correo: "johana.sb@arcis.com", puesto: "Gerencia Prestacional", creacion: "2024-01-10T10:30:00" },
    { id: 1002, nombre: "Lucas", apellido: "Gimenez", correo: "lucas.g@arcis.com", puesto: "Sistemas", creacion: "2024-01-10T11:45:00" },
    { id: 1003, nombre: "Mariela", apellido: "Vargas", correo: "mariela.v@arcis.com", puesto: "Contable", creacion: "2024-03-20T14:00:00" }
];

const puestosEmpresa = [
    "Gerencia Prestacional", "Coordinadora AT", "Médico", 
    "Kinesiólogo", "Cuidador", "Enfermería", 
    "Contable", "Recepción", "Sistemas"
];


// --- DATOS INICIALES (Obras Sociales - Estructura de objetos para CRUD)
let obrasSocialesData = [
    { id: 1, nombre: "PAMI (Instituto Nacional de Servicios Sociales para Jubilados y Pensionados)", nombreCorto: "PAMI", contacto: "0800-222-7264", estado: "Habilitada" },
    { id: 2, nombre: "OSDE (Organización de Servicios Directos Empresarios)", nombreCorto: "OSDE", contacto: "0810-555-6733", estado: "Habilitada" },
    { id: 3, nombre: "Particulares", nombreCorto: "Particular", contacto: "N/A", estado: "Habilitada" },
    { id: 4, nombre: "PRIS - Si.Pro.Sa.", nombreCorto: "PRIS - Si.Pro.Sa.", contacto: "420-1313", estado: "Deshabilitada" },
    { id: 5, nombre: "I.P.S.S.T. (Instituto de Previsión y Seguridad Social de Tucumán)", nombreCorto: "I.P.S.S.T.", contacto: "450-7000", estado: "Habilitada" }
];

// Lista de nombres de Obra Social (usada en formularios de Pacientes/Prestadores)
const obrasSociales = obrasSocialesData.map(o => o.nombre); 

const prestaciones = [
    "Enfermería: Visita", "Enfermería: Por Hora", "Cuidador domiciliario: Por Hora", 
    "Fonoaudiología: Sesión", "Kinesiología General: Sesión", "Psiquiatría: Sesión", 
    "Psicología: Sesión", "Medico Pediatría: Consulta", "A.T. Acompañante Terapéutico: Por Hora", 
    "Medico Gerontólogo: Consulta", "Medico Clínico: Visita"
];

// --- DATOS INICIALES (Turnero Salud Mental) ---
let especialistasSaludMental = [
    { id: 501, nombre: "Dr. Ana", apellido: "García", especialidad: "Psiquiatría", matricula: "M501" },
    { id: 502, nombre: "Lic. Martín", apellido: "López", especialidad: "Psicología", matricula: "L502" },
    { id: 503, nombre: "Dr. Carla", apellido: "Ruiz", especialidad: "Psiquiatría", matricula: "M503" }
];

// Los turnos ahora almacenan fecha, hora y especialista ID
let turnos = [
    // Ejemplo de turno reservado para Sofía Gómez (Turno ocupado)
    { id: 2001, paciente: "Sofía Gómez", telefono: "3815551111", dni: "40123456", fecha: "2025-12-10", hora: "10:15", especialistaId: 501, sesion: "Psiquiatría: Sesión", adjuntoOME: true, adjuntoPAMI: true },
    // Ejemplo de otro turno ocupado
    { id: 2002, paciente: "Carlos Ruiz", telefono: "3815552222", dni: "25987654", fecha: "2025-12-07", hora: "14:00", especialistaId: 502, sesion: "Psicología: Sesión", adjuntoOME: true, adjuntoPAMI: false }
];


// --- VARIABLES DE CONFIGURACIÓN Y ORDENAMIENTO ---
let DIAS_ALERTA_COMODATO = 30; // Valor configurable por defecto
let currentSortPrestadores = { column: 'apellido', direction: 'asc' }; 
let currentSortPacientes = { column: 'apellido', direction: 'asc' }; 
let currentSortObras = { column: 'nombreCorto', direction: 'asc' }; 
let currentSortAdmin = { column: 'apellido', direction: 'asc' }; 

// --- PERSISTENCIA (localStorage) ---

function guardarConfig() {
    const config = {
        diasAlertaComodato: DIAS_ALERTA_COMODATO,
        puestosEmpresa: puestosEmpresa // Guardar puestos también
    };
    localStorage.setItem('arcis_config', JSON.stringify(config));
}

function cargarConfig() {
    const configData = localStorage.getItem('arcis_config');
    if (configData) {
        const config = JSON.parse(configData);
        if (config.diasAlertaComodato) {
            DIAS_ALERTA_COMODATO = config.diasAlertaComodato;
        }
        if (config.puestosEmpresa && config.puestosEmpresa.length > 0) {
             // Reemplaza los puestos por los guardados (manteniendo la referencia al array original)
             puestosEmpresa.splice(0, puestosEmpresa.length, ...config.puestosEmpresa);
        }
    }
}

function guardarPrestadores() {
  localStorage.setItem("prestadores", JSON.stringify(prestadores));
}
function guardarPacientes() {
    localStorage.setItem("pacientes", JSON.stringify(pacientes));
}
function guardarObras() {
    localStorage.setItem("obrasSocialesData", JSON.stringify(obrasSocialesData));
}
function guardarAdmin() {
    localStorage.setItem("administradores", JSON.stringify(administradores));
}
function guardarTurnos() {
    localStorage.setItem("turnos", JSON.stringify(turnos));
}

// Cargar datos de localStorage si existen
cargarConfig();
const storedPrestadores = localStorage.getItem("prestadores");
if (storedPrestadores && JSON.parse(storedPrestadores).length > 0) { prestadores = JSON.parse(storedPrestadores); } else { guardarPrestadores(); }

const storedPacientes = localStorage.getItem("pacientes");
if (storedPacientes && JSON.parse(storedPacientes).length > 0) { 
     pacientes = JSON.parse(storedPacientes); 
     // Asegurarse de que las nuevas propiedades existan en objetos antiguos
     pacientes.forEach(p => {
         p.equipamientoAsignado = p.equipamientoAsignado || [];
         p.comodatoFamiliar = p.comodatoFamiliar || "";
         p.comodatoInicio = p.comodatoInicio || "";
         p.comodatoFin = p.comodatoFin || "";
         p.comodatoAdjunto = p.comodatoAdjunto || "";
         p.legajoAdjunto = p.legajoAdjunto || ""; // Asegurar el nuevo campo
     });
} else { 
    guardarPacientes(); 
}

const storedObras = localStorage.getItem("obrasSocialesData");
if (storedObras && JSON.parse(storedObras).length > 0) { obrasSocialesData = JSON.parse(storedObras); } else { guardarObras(); }

const storedAdmin = localStorage.getItem("administradores");
if (storedAdmin && JSON.parse(storedAdmin).length > 0) { administradores = JSON.parse(storedAdmin); } else { guardarAdmin(); }

const storedTurnos = localStorage.getItem("turnos");
if (storedTurnos && JSON.parse(storedTurnos).length > 0) { turnos = JSON.parse(storedTurnos); } else { guardarTurnos(); }


// ------------------- FUNCIONES DE VINCULACIÓN Y BÚSQUEDA -------------------

// Busca un prestador activo que ofrezca una prestación.
function buscarPrestadorPorPrestacion(prestacion) {
    const prestadorEncontrado = prestadores.find(p => 
        p.prestacion === prestacion && p.estado === "Habilitado"
    );
    return prestadorEncontrado ? `${prestadorEncontrado.apellido}, ${prestadorEncontrado.nombre}` : 'Sin Prestador Activo';
}

// Obtiene la lista de pacientes asignados a una prestación
function obtenerPacientesAsignados(prestacion) {
    const pacientesAsignados = pacientes.filter(p => p.prestacionAsignada === prestacion);
    return pacientesAsignados;
}

// Obtiene la lista de pacientes asignados a una obra social 
function obtenerPacientesPorObraSocial(nombreObraSocial) {
    const pacientesAsignados = pacientes.filter(p => p.obraSocial === nombreObraSocial);
    return pacientesAsignados;
}

// Muestra el listado de pacientes asignados a una Obra Social específica 
function verPacientesPorObraSocial(nombreObraSocial) {
    const pacientesAsignados = obtenerPacientesPorObraSocial(nombreObraSocial);
    
    let lista = pacientesAsignados.map(p => 
        `- ${p.apellido}, ${p.nombre} (DNI: ${p.dni}) - Servicio: ${p.prestacionAsignada || 'N/A'}`
    ).join('\n');
    
    if (!lista) lista = `No hay pacientes activos con la obra social ${nombreObraSocial} asignada.`;

    alert(`Pacientes asignados a la Obra Social: ${nombreObraSocial}\n\n${lista}`);
}

// FUNCIÓN MODIFICADA PARA SIMULAR VISTA PREVIA (EVITANDO ERROR DNS)
function verDocumento(nombreArchivo, tipo) {
    if (!nombreArchivo) {
        alert(`No hay archivo ${tipo} adjunto.`);
        return;
    }
    
    // Alerta que simula la apertura y explica la limitación
    alert(`ACCESO DIRECTO SIMULADO: \n\nEl sistema intentaría cargar el archivo:\n  "${nombreArchivo}"\n\ndesde la ubicación remota (tipo ${tipo}). \n\n(Se requiere un servidor de archivos real para que esta función abra el documento directamente en una nueva pestaña).`);
}


// ------------------- FUNCIONES DE GESTIÓN DE PACIENTES -------------------

function eliminarPaciente(id) {
    if (confirm('¿Está seguro de que desea eliminar este paciente? Esta acción no se puede deshacer.')) {
        pacientes = pacientes.filter(p => p.id !== id);
        guardarPacientes();
        actualizarTablaPacientes();
        alert('Paciente eliminado con éxito.');
    }
}

function filtrarYOrdenarPacientes(filterNombre = '', filterDNI = '') {
    const nombreLower = filterNombre.toLowerCase();
    const dniStr = filterDNI.toString();

    let data = pacientes.map(p => { 
        return {
            ...p,
            prestadorAsignadoNombre: buscarPrestadorPorPrestacion(p.prestacionAsignada)
        };
    }).filter(p => {
        const nombreCompleto = `${p.nombre} ${p.apellido}`.toLowerCase();
        const coincideNombre = !nombreLower || nombreCompleto.includes(nombreLower);
        const coincideDNI = !dniStr || p.dni.includes(dniStr);
        return coincideNombre && coincideDNI;
    });

    data.sort((a, b) => {
        let valA = a[currentSortPacientes.column].toString().toLowerCase();
        let valB = b[currentSortPacientes.column].toString().toLowerCase();

        if (valA < valB) return currentSortPacientes.direction === 'asc' ? -1 : 1;
        if (valA > valB) return currentSortPacientes.direction === 'asc' ? 1 : -1;
        return 0;
    });

    return data;
}

function ordenarTablaPacientes(columna) {
    if (currentSortPacientes.column === columna) {
        currentSortPacientes.direction = currentSortPacientes.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortPacientes.column = columna;
        currentSortPacientes.direction = 'asc';
    }
    actualizarTablaPacientes();
}

let csvPendiente = null; // Guarda el CSV a descargar

// ---------- MOSTRAR PREVIEW ----------
function mostrarPreview(csvContent) {
    csvPendiente = csvContent;

    const modal = document.getElementById("modalPreview");
    const tabla = document.getElementById("previewTable");

    tabla.innerHTML = ""; // limpio

    const lineas = csvContent.trim().split("\n");

    lineas.forEach((linea, index) => {
        const fila = document.createElement("tr");
        const columnas = linea.split(";");

        columnas.forEach(col => {
            const celda = document.createElement(index === 0 ? "th" : "td");
            celda.textContent = col.replace(/"/g, "");
            fila.appendChild(celda);
        });

        tabla.appendChild(fila);
    });

    modal.style.display = "flex";
}

function cerrarPreview() {
    document.getElementById("modalPreview").style.display = "none";
    csvPendiente = null;
}

// ---------- DESCARGAR DESDE EL PREVIEW ----------
function descargarCSV() {
    if (!csvPendiente) return;

    const blob = new Blob([csvPendiente], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    const nombre = "ARCIS_Pacientes_" + new Date().toLocaleDateString() + ".csv";

    link.setAttribute("href", url);
    link.setAttribute("download", nombre);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    cerrarPreview();
}


// =========================
//  EXPORTAR TODOS PACIENTES
// =========================
function exportarPacientesAExcel() {
    const dataToExport = filtrarYOrdenarPacientes(
        document.getElementById('filter-paciente-nombre')?.value || '', 
        document.getElementById('filter-paciente-dni')?.value || ''
    );
    
    let csvContent = "ID;Apellido;Nombre;DNI;Afiliado;Obra Social;Servicio Asignado;Prestador Asignado;Domicilio;Telefono;Info Adicional;Equipamiento Asignado;Familiar Comodato;Fecha Inicio Comodato;Fecha Fin Comodato\n";

    dataToExport.forEach(p => {
        const equipamientoStr = (p.equipamientoAsignado || []).join(', ');
        let row = `${p.id};${p.apellido};${p.nombre};${p.dni};${p.afiliado || ''};"${p.obraSocial}";"${p.prestacionAsignada || 'N/A'}";"${p.prestadorAsignadoNombre || 'N/A'}";"${p.domicilio || ''}";${p.telefono || ''};"${p.infoAdicional || ''}";"${equipamientoStr}";"${p.comodatoFamiliar || ''}";"${p.comodatoInicio || ''}";"${p.comodatoFin || ''}"\n`;
        csvContent += row;
    });

    // 👉 Mostrar preview en vez de descargar directo
    mostrarPreview(csvContent);
}



// ================================
//  EXPORTAR POR OBRA SOCIAL
// ================================
function exportarPacientesPorObraSocial(nombreObraSocial) {
    const dataToExport = obtenerPacientesPorObraSocial(nombreObraSocial).map(p => { 
        return {
            ...p,
            prestadorAsignadoNombre: buscarPrestadorPorPrestacion(p.prestacionAsignada)
        };
    });
    
    let csvContent = "ID;Apellido;Nombre;DNI;Afiliado;Obra Social;Servicio Asignado;Prestador Asignado;Domicilio;Telefono;Info Adicional;Equipamiento Asignado;Familiar Comodato;Fecha Inicio Comodato;Fecha Fin Comodato\n";

    dataToExport.forEach(p => {
        const equipamientoStr = (p.equipamientoAsignado || []).join(', ');
        let row = `${p.id};${p.apellido};${p.nombre};${p.dni};${p.afiliado || ''};"${p.obraSocial}";"${p.prestacionAsignada || 'N/A'}";"${p.prestadorAsignadoNombre || 'N/A'}";"${p.domicilio || ''}";${p.telefono || ''};"${p.infoAdicional || ''}";"${equipamientoStr}";"${p.comodatoFamiliar || ''}";"${p.comodatoInicio || ''}";"${p.comodatoFin || ''}"\n`;
        csvContent += row;
    });


    // 👉 Mostrar preview en vez de descargar directo
    mostrarPreview(csvContent);
}

// =========================
//  EXPORTAR PRESTADORES CON PREVIEW
// =========================
function exportarPrestadoresAExcel() {

    // Si no existe la variable `prestadores`, revisá que esté declarada globalmente igual que en pacientes
    if (!prestadores || prestadores.length === 0) {
        alert("No hay prestadores para exportar.");
        return;
    }

    let csvContent = 
        "ID;Apellido;Nombre;Prestación;Estado;Teléfono;Matrícula;Obras Sociales;Pacientes Asignados\n";

    const dataToExport = prestadores.map(p => {
        return {
            ...p,
            pacientesAsignadosCount: obtenerPacientesAsignados(p.prestacion).length
        };
    });

    dataToExport.forEach(p => {
        const obras = Array.isArray(p.obrasSociales) 
            ? p.obrasSociales.join(", ")
            : (p.obraSocial || "");

        let row = 
            `${p.id};` +
            `"${p.apellido}";` +
            `"${p.nombre}";` +
            `"${p.prestacion}";` +
            `"${p.estado || 'Deshabilitado'}";` +
            `"${p.telefono || ''}";` +
            `"${p.matricula || ''}";` +
            `"${obras}";` +
            `${p.pacientesAsignadosCount}\n`;

        csvContent += row;
    });

    // 👉 Mostrar el PREVIEW en el mismo modal
    mostrarPreview(csvContent);
}




// ------------------- LÓGICA DE VISTAS (PACIENTES) -------------------

function mostrarFormularioPaciente(contenedor, idPaciente = null) {
    
    const isEditing = idPaciente !== null;
    const paciente = isEditing ? pacientes.find(p => p.id === idPaciente) : {};
    const buttonText = isEditing ? 'Guardar Cambios' : 'Guardar paciente';

    // Opciones de Obra Social
    const opcionesObras = obrasSocialesData.map(o => o.nombreCorto).map(o => `<option value="${o}" ${o === paciente.obraSocial ? 'selected' : ''}>${o}</option>`).join('');
    // Opciones de Prestación
    const opcionesPrestaciones = prestaciones.map(p => `<option value="${p}" ${p === paciente.prestacionAsignada ? 'selected' : ''}>${p}</option>`).join('');


    contenedor.innerHTML = `
        <h3>${isEditing ? 'Editar Paciente (ID: ' + idPaciente + ')' : 'Registro de Pacientes'}</h3>
        <form id="formPaciente">
            <div class="form-header">Datos del Paciente</div>
            <label>Nombre y Apellido:</label>
            <input type="text" id="nombreApellido" value="${paciente.apellido ? paciente.apellido + ', ' + paciente.nombre : ''}" placeholder="Ej: María López" required>
            <label>Número de DNI:</label>
            <input type="number" id="dni" value="${paciente.dni || ''}" placeholder="Ej: 40123456" required>
            <label>Domicilio:</label>
            <input type="text" id="domicilio" value="${paciente.domicilio || ''}" placeholder="Ej: Av. Belgrano 123">
            <label>Teléfono:</label>
            <input type="tel" id="telefono" value="${paciente.telefono || ''}" placeholder="Ej: 3815555555">
            <label>N° de afiliado / expediente:</label>
            <input type="text" id="afiliado" value="${paciente.afiliado || ''}" placeholder="Ej: 123456/00">
            
            <label>Obra Social:</label>
            <select id="obraSocial">
                <option value="">Seleccionar...</option>
                ${opcionesObras}
            </select>

            <label>Prestación Asignada:</label>
            <select id="prestacionAsignada">
                <option value="">Seleccionar servicio...</option>
                ${opcionesPrestaciones}
            </select>
            <p style="font-size: 0.9em; color: var(--gris-oscuro);">* Al asignar la prestación, el sistema buscará un Prestador **Habilitado** asociado a ese servicio.</p>

            <label>Información adicional:</label>
            <textarea rows="3" id="infoAdicional" placeholder="Ej: paciente diabético, usa oxígeno, etc.">${paciente.infoAdicional || ''}</textarea>
            
            <label>Adjuntar Legajo (PDF):</label>
            <input type="file" id="legajoAdjuntoFile" accept="application/pdf">
            ${paciente.legajoAdjunto ? 
                `<p style="font-size: 0.9em; margin-top: 5px;">Archivo actual: 
                    <a href="#" onclick="verDocumento('${paciente.legajoAdjunto}', 'legajos'); return false;" style="color: var(--verde-oscuro); font-weight: 500;">
                        <i class="fas fa-file-pdf"></i> **${paciente.legajoAdjunto}** (Acceso Directo)
                    </a>
                </p>` :
                `<p style="font-size: 0.9em; color: var(--gris-oscuro);">No hay legajo adjunto.</p>`
            }
            <p style="font-size: 0.9em; color: var(--gris-oscuro);">* Al subir un nuevo archivo, el anterior será reemplazado.</p>
            
            <div class="form-buttons">
                <button type="button" onclick="mostrarListadoPacientes(document.getElementById('contenido'))">Cancelar</button>
                <button type="submit" class="create-button">${buttonText}</button>
            </div>
        </form>`;
    
    const form = document.getElementById("formPaciente");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const nombreCompleto = document.getElementById("nombreApellido").value.split(',').map(s => s.trim());
        const apellido = nombreCompleto[0] || '';
        const nombre = nombreCompleto[1] || apellido; 
        
        // Simular subida de legajo
        const fileInputLegajo = document.getElementById("legajoAdjuntoFile");
        let adjuntoNombreLegajo = paciente.legajoAdjunto || "";

        if (fileInputLegajo && fileInputLegajo.files.length > 0) {
            adjuntoNombreLegajo = fileInputLegajo.files[0].name; // Simula guardar el nombre del archivo subido
        }


        const data = {
            apellido: apellido,
            nombre: nombre,
            dni: document.getElementById("dni").value,
            domicilio: document.getElementById("domicilio").value,
            telefono: document.getElementById("telefono").value,
            afiliado: document.getElementById("afiliado").value,
            obraSocial: document.getElementById("obraSocial").value,
            prestacionAsignada: document.getElementById("prestacionAsignada").value, // Campo clave para la vinculación
            infoAdicional: document.getElementById("infoAdicional").value,
        };

        if (isEditing) {
            const index = pacientes.findIndex(p => p.id === idPaciente);
            if (index !== -1) {
                // Mantener equipamiento y comodato
                const equipamientoActual = pacientes[index].equipamientoAsignado || [];
                const comodatoFamiliar = pacientes[index].comodatoFamiliar || "";
                const comodatoInicio = pacientes[index].comodatoInicio || "";
                const comodatoFin = pacientes[index].comodatoFin || "";
                const comodatoAdjunto = pacientes[index].comodatoAdjunto || "";

                pacientes[index] = { 
                    id: idPaciente, 
                    ...data, 
                    equipamientoAsignado: equipamientoActual,
                    comodatoFamiliar: comodatoFamiliar,
                    comodatoInicio: comodatoInicio,
                    comodatoFin: comodatoFin,
                    comodatoAdjunto: comodatoAdjunto,
                    legajoAdjunto: adjuntoNombreLegajo // Guardar el legajo simulado
                };
            }
        } else {
            const nuevo = {
                id: pacientes.length > 0 ? Math.max(...pacientes.map(p => p.id)) + 1 : 101, // Usar 101 para Pacientes para distinguirlos
                ...data,
                equipamientoAsignado: [], // Inicializar el campo de equipamiento
                comodatoFamiliar: "", comodatoInicio: "", comodatoFin: "", comodatoAdjunto: "", // Inicializar campos de comodato
                legajoAdjunto: adjuntoNombreLegajo // Guardar el legajo simulado
            };
            pacientes.push(nuevo);
        }

        guardarPacientes();
        mostrarListadoPacientes(document.getElementById("contenido"));
        alert(`Paciente ${isEditing ? 'actualizado' : 'creado'} con éxito. El Prestador será asignado automáticamente.`);
    });
}

function actualizarTablaPacientes() {
    const filterNombre = document.getElementById('filter-paciente-nombre')?.value || '';
    const filterDNI = document.getElementById('filter-paciente-dni')?.value || '';
    const tablaBody = document.getElementById('pacientes-table-body');
    
    if (!tablaBody) return; 

    const pacientesFiltrados = filtrarYOrdenarPacientes(filterNombre, filterDNI);

    let filas = pacientesFiltrados.map(p => {
        const prestadorNombre = buscarPrestadorPorPrestacion(p.prestacionAsignada); // Obtener el nombre del prestador
        return `
            <tr>
                <td>${p.id}</td>
                <td>${p.apellido}, ${p.nombre}</td>
                <td>${p.dni}</td>
                <td>${p.obraSocial}</td>
                <td>${p.prestacionAsignada || 'Sin asignar'}</td>
                <td>${prestadorNombre}</td> <td>${p.afiliado || 'N/A'}</td>
                <td>
                    <button class="action-btn" title="Ver" onclick="verPaciente(${p.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn" title="Editar" onclick="mostrarFormularioPaciente(document.getElementById('contenido'), ${p.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Eliminar" onclick="eliminarPaciente(${p.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    if (!filas) filas = `<tr><td colspan="8" style="text-align:center;">No se encontraron pacientes con esos criterios.</td></tr>`;
    
    tablaBody.innerHTML = filas;

    document.querySelectorAll('#pacientes-table-container th').forEach(th => th.classList.remove('sorted-asc', 'sorted-desc'));
    const activeHeader = document.getElementById(`header-paciente-${currentSortPacientes.column}`);
    if (activeHeader) {
        activeHeader.classList.add(currentSortPacientes.direction === 'asc' ? 'sorted-asc' : 'sorted-desc');
    }
}


function mostrarListadoPacientes(contenedor) {
    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>Listado de Pacientes</h3>
            <div>
                <button class="nuevo-btn" onclick="exportarPacientesAExcel()">Descargar Excel <i class="fas fa-file-excel"></i></button>
                <button class="nuevo-btn" onclick="mostrarFormularioPaciente(document.getElementById('contenido'))">+ Nuevo Paciente</button>
            </div>
        </div>
        
        ${generarPanelEstadisticas()}

        <div class="filter-area">
            <h4>Filtrar</h4>
            <div class="filter-controls">
                <div>
                    <label for="filter-paciente-nombre">Nombre o Apellido</label>
                    <input type="text" id="filter-paciente-nombre" oninput="actualizarTablaPacientes()">
                </div>
                <div>
                    <label for="filter-paciente-dni">Número de DNI</label>
                    <input type="number" id="filter-paciente-dni" oninput="actualizarTablaPacientes()">
                </div>
            </div>
        </div>

        <h4>Listado de Pacientes Activos</h4>
        <div id="pacientes-table-container">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th id="header-paciente-apellido" onclick="ordenarTablaPacientes('apellido')">Nombre completo</th>
                        <th id="header-paciente-dni" onclick="ordenarTablaPacientes('dni')">DNI</th>
                        <th>Obra Social</th>
                        <th>Servicio Asignado</th>
                        <th>Prestador Asignado</th> 
                        <th>N° Afiliado / Exp.</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="pacientes-table-body">
                    </tbody>
            </table>
        </div>
    `;
    
    actualizarTablaPacientes();
    renderizarGraficos(); // Renderizar los gráficos después de cargar la vista

}


function verPaciente(idPaciente) {
    const paciente = pacientes.find(p => p.id === idPaciente);
    if (!paciente) return;

    const contenedor = document.getElementById("contenido");
    const prestador = buscarPrestadorPorPrestacion(paciente.prestacionAsignada);

    contenedor.innerHTML = `
        <h3 style="color: var(--verde-oscuro);">Ficha del Paciente (ID: ${paciente.id})</h3>

        <div class="detalle-paciente">

            <div class="detalle-item">
                <strong>Nombre completo:</strong> ${paciente.apellido}, ${paciente.nombre}
            </div>

            <div class="detalle-item">
                <strong>DNI:</strong> ${paciente.dni}
            </div>

            <div class="detalle-item">
                <strong>Domicilio:</strong> ${paciente.domicilio || '—'}
            </div>

            <div class="detalle-item">
                <strong>Teléfono:</strong> ${paciente.telefono || '—'}
            </div>

            <div class="detalle-item">
                <strong>Obra Social:</strong> 
                ${paciente.obraSocial ? `<span class="badge-os">${paciente.obraSocial}</span>` : '—'}
            </div>

            <div class="detalle-item">
                <strong>Prestación Asignada:</strong> 
                ${paciente.prestacionAsignada 
                    ? `<span class="badge-servicio">${paciente.prestacionAsignada}</span>` 
                    : '—'}
                <div class="detalle-sub">
                    Prestador asignado: <strong>${prestador || '—'}</strong>
                </div>
            </div>

            <div class="detalle-item">
                <strong>N° de afiliado / expediente:</strong> ${paciente.afiliado || '—'}
            </div>

            <div class="detalle-section">
                <h4>Información Adicional</h4>
                <p>${paciente.infoAdicional || 'Sin información adicional.'}</p>
            </div>

            <div class="detalle-section">
                <h4>Equipamiento Asignado</h4>
                <p>${paciente.equipamientoAsignado?.length 
                        ? paciente.equipamientoAsignado.join(', ')
                        : 'No tiene equipamiento asignado'}
                </p>
            </div>

            <div class="detalle-section">
                <h4>Comodato</h4>
                <p><strong>Familiar:</strong> ${paciente.comodatoFamiliar || '—'}</p>
                <p><strong>Inicio:</strong> ${paciente.comodatoInicio || '—'}</p>
                <p><strong>Fin:</strong> ${paciente.comodatoFin || '—'}</p>
                <p><strong>Adjunto:</strong> ${paciente.comodatoAdjunto || '—'}</p>
            </div>

            <div class="detalle-buttons">
                <button class="btn-volver" onclick="mostrarListadoPacientes(document.getElementById('contenido'))">Volver</button>
                <button class="btn-editar" onclick="mostrarFormularioPaciente(document.getElementById('contenido'), ${idPaciente})">Editar</button>
            </div>
        </div>
    `;
}


// ------------------- FUNCIONES DE GESTIÓN DE PRESTADORES -------------------

function eliminarPrestador(id) {
    if (confirm('¿Está seguro de que desea eliminar este prestador? Esta acción no se puede deshacer.')) {
        prestadores = prestadores.filter(p => p.id !== id);
        guardarPrestadores();
        actualizarTablaPrestadores();
        // Opcional: Notificar a los pacientes que su prestador ya no está
        alert('Prestador eliminado con éxito. Los pacientes que tenían este servicio ahora figuran como "Sin Prestador Activo".');
    }
}

// Muestra el listado de pacientes asignados a un prestador
function verPacientesAsignados(prestacion) {
    const pacientesAsignados = obtenerPacientesAsignados(prestacion);
    let lista = pacientesAsignados.map(p => `- ${p.apellido}, ${p.nombre} (DNI: ${p.dni}) - Obra: ${p.obraSocial}`).join('\n');
    if (!lista) lista = 'No hay pacientes activos con esta prestación asignada.';

    alert(`Pacientes con la prestación: ${prestacion}\n\n${lista}`);
}

function filtrarYOrdenarPrestadores(filterNombre = '', filterPrestacion = '') {
    const nombreLower = filterNombre.toLowerCase();
    const prestacionLower = filterPrestacion.toLowerCase();

    let data = prestadores.map(p => { // Añadimos la cuenta de pacientes para mostrar en la tabla
         return {
            ...p,
            pacientesAsignadosCount: obtenerPacientesAsignados(p.prestacion).length
         }
    }).filter(p => {
        const nombreCompleto = `${p.nombre} ${p.apellido}`.toLowerCase();
        const coincideNombre = !nombreLower || nombreCompleto.includes(nombreLower);
        const coincidePrestacion = !prestacionLower || p.prestacion.toLowerCase().includes(prestacionLower);
        return coincideNombre && coincidePrestacion;
    });

    data.sort((a, b) => {
        let valA = a[currentSortPrestadores.column].toString().toLowerCase();
        let valB = b[currentSortPrestadores.column].toString().toLowerCase();

        if (valA < valB) return currentSortPrestadores.direction === 'asc' ? -1 : 1;
        if (valA > valB) return currentSortPrestadores.direction === 'asc' ? 1 : -1;
        return 0;
    });

    return data;
}

function ordenarTablaPrestadores(columna) {
    if (currentSortPrestadores.column === columna) {
        currentSortPrestadores.direction = currentSortPrestadores.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortPrestadores.column = columna;
        currentSortPrestadores.direction = 'asc';
    }
    actualizarTablaPrestadores();
}

function actualizarTablaPrestadores() {
    const filterNombre = document.getElementById('filter-nombre')?.value || '';
    const filterPrestacion = document.getElementById('filter-prestacion')?.value || '';
    const tablaBody = document.getElementById('prestadores-table-body');
    
    if (!tablaBody) return; 

    const prestadoresFiltrados = filtrarYOrdenarPrestadores(filterNombre, filterPrestacion);

    let filas = prestadoresFiltrados.map(p => {
        const osArray = Array.isArray(p.obrasSociales) ? p.obrasSociales : [p.obraSocial]; 
        const osTags = osArray.map(os => `<span class="os-tag">${os}</span>`).join('');
        
        const estadoTexto = p.estado || "Deshabilitado";
        const estadoClase = estadoTexto === 'Habilitado' ? 'status-habilitado' : 'status-deshabilitado';
        
        return `
            <tr>
                <td>
                    <img src="${p.foto || 'default-user.png'}" class="foto-prestador" />
                </td>
                <td>${p.id}</td>
                <td>${p.apellido}, ${p.nombre}</td>
                <td>${p.prestacion}</td>
                <td>
                    <span class="status-tag ${estadoClase}">
                        ${estadoTexto}
                    </span>
                </td>
                <td>${p.pacientesAsignadosCount}
                     <button class="action-btn" title="Ver Pacientes" onclick="verPacientesAsignados('${p.prestacion}')">
                        <i class="fas fa-users"></i>
                    </button>
                </td> 
                <td>${osTags}</td>
                <td>
                    <button class="action-btn" title="Editar" onclick="mostrarFormularioPrestador(document.getElementById('contenido'), ${p.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Eliminar" onclick="eliminarPrestador(${p.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    if (!filas) filas = `<tr><td colspan="7" style="text-align:center;">No se encontraron prestadores con esos criterios.</td></tr>`;
    
    tablaBody.innerHTML = filas;

    document.querySelectorAll('#prestadores-table-container th').forEach(th => th.classList.remove('sorted-asc', 'sorted-desc'));
    const activeHeader = document.getElementById(`header-apellido`);
    if (activeHeader) {
        activeHeader.classList.add(currentSortPrestadores.direction === 'asc' ? 'sorted-asc' : 'sorted-desc');
    }
}

function mostrarFormularioPrestador(contenedor, idPrestador = null) {
    
    const isEditing = idPrestador !== null;
    const prestador = isEditing ? prestadores.find(p => p.id === idPrestador) : {};

    const opcionesObras = obrasSocialesData.map(o => o.nombreCorto).map(o => `<option value="${o}" ${o === prestador.obraSocial || (prestador.obrasSociales && prestador.obrasSociales.includes(o)) ? 'selected' : ''}>${o}</option>`).join('');
    const opcionesPrestaciones = prestaciones.map(p => `<option value="${p}" ${p === prestador.prestacion ? 'selected' : ''}>${p}</option>`).join('');
    
    const estadoOptions = isEditing ? `
        <label>Estado</label>
        <select id="estado">
            <option value="Habilitado" ${prestador.estado === 'Habilitado' ? 'selected' : ''}>Habilitado</option>
            <option value="Deshabilitado" ${prestador.estado === 'Deshabilitado' ? 'selected' : ''}>Deshabilitado</option>
        </select>
    ` : '';

contenedor.innerHTML = `
    <form id="formPrestador">
        <div class="form-header">${isEditing ? 'Editar Prestador (ID: ' + idPrestador + ')' : 'Nuevo Prestador'}</div>
        
        <div class="form-grid">
            <div>
                 <label class="file-upload">
                    <input type="file" id="fotoPrestador" accept="image/*">
                    <i class="fas fa-upload"></i> Subir foto del prestador
                </label>

                <div class="preview-container">
                    <img id="fotoPreview" src="${prestador.foto || 'default-user.png'}" class="preview-img" style="${prestador.foto ? 'display:block;' : 'display:none;'}">
                </div>

                <label>Apellido</label>
                <input type="text" id="apellido" value="${prestador.apellido || ''}" required>

                <label>Nombre</label>
                <input type="text" id="nombre" value="${prestador.nombre || ''}" required>

                <label>Matrícula</label>
                <input type="text" id="matricula" value="${prestador.matricula || ''}">

                <label>Teléfono</label>
                <input type="tel" id="telefono" placeholder="3815555555" value="${prestador.telefono || ''}">

                <label>Obra Social (Principal)</label>
                <select id="obraSocial" required>
                    <option value="">Seleccionar obra social...</option>
                    ${opcionesObras}
                </select>

                <label>Prestación</label>
                <select id="prestacion" required>
                    <option value="">Seleccionar...</option>
                    ${opcionesPrestaciones}
                </select>

                ${estadoOptions}
            </div>
        </div>

        <div class="form-buttons">
            <button type="button" onclick="mostrarListadoPrestadores(document.getElementById('contenido'))">Cancelar</button>
            <button type="submit" class="create-button">${isEditing ? 'Guardar Cambios' : 'Guardar Prestador'}</button>
        </div>
    </form>
`;

const form = document.getElementById("formPrestador");
const fotoInput = document.getElementById("fotoPrestador");
const fotoPreview = document.getElementById("fotoPreview");

// Preview de la imagen
if (fotoInput) {
    fotoInput.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                fotoPreview.src = e.target.result;
                fotoPreview.style.display = 'block';
            };
            reader.readAsDataURL(this.files[0]);
        }
    });
}


function guardarPrestadorFinal(fotoBase64) {

    const data = {
        nombre: document.getElementById("nombre").value,
        apellido: document.getElementById("apellido").value,
        prestacion: document.getElementById("prestacion").value,
        obraSocial: document.getElementById("obraSocial").value,
        matricula: document.getElementById("matricula")?.value || "",
        telefono: document.getElementById("telefono")?.value || "",
        foto: fotoBase64
    };

    if (isEditing) {
        const index = prestadores.findIndex(p => p.id === idPrestador);
        if (index !== -1) {
            prestadores[index].nombre = data.nombre;
            prestadores[index].apellido = data.apellido;
            prestadores[index].prestacion = data.prestacion;
            prestadores[index].matricula = data.matricula;
            prestadores[index].telefono = data.telefono;
            prestadores[index].obrasSociales = [data.obraSocial];
            prestadores[index].estado = document.getElementById("estado").value;
            prestadores[index].foto = data.foto; // ← FOTO GUARDADA
        }
    } else {
        const nuevo = {
            id: prestadores.length > 0 ? Math.max(...prestadores.map(p => p.id)) + 1 : 1,
            nombre: data.nombre,
            apellido: data.apellido,
            prestacion: data.prestacion,
            matricula: data.matricula,
            telefono: data.telefono,
            estado: "Habilitado",
            obrasSociales: [data.obraSocial],
            legajo: "Subir legajo",
            foto: data.foto // ← FOTO GUARDADA
        };
        prestadores.push(nuevo);
    }


    guardarPrestadores();
    mostrarListadoPrestadores(document.getElementById("contenido"));
    alert(`Prestador ${isEditing ? 'actualizado' : 'creado'} con éxito. Pacientes con el servicio ${data.prestacion} han sido vinculados automáticamente.`);
};


form.addEventListener("submit", (e) => {
    e.preventDefault();

    let nuevaFoto = prestador.foto || "";

    // Si el usuario seleccionó una imagen nueva
    if (fotoInput.files && fotoInput.files[0]) {
        const reader = new FileReader();
        reader.onload = () => {
            guardarPrestadorFinal(reader.result); 
        };
        reader.readAsDataURL(fotoInput.files[0]);
    } else {
        // No cambió foto → guardamos igual
        guardarPrestadorFinal(nuevaFoto);
    }
});
}

function mostrarListadoPrestadores(contenedor) {
    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>Listado de Prestadores</h3>
            <div>
                <button class="nuevo-btn" onclick="exportarPrestadoresAExcel()">Descargar Excel <i class="fas fa-file-excel"></i></button>
                <button class="nuevo-btn" onclick="mostrarFormularioPrestador(document.getElementById('contenido'))">+ Nuevo Prestador</button>
            </div>
        </div>
        
        <div class="filter-area">
            <h4>Filtrar</h4>
            <div class="filter-controls">
                <div>
                    <label for="filter-nombre">Nombre o Apellido</label>
                    <input type="text" id="filter-nombre" oninput="actualizarTablaPrestadores()">
                </div>
                <div>
                    <label for="filter-prestacion">Prestación</label>
                    <input type="text" id="filter-prestacion" oninput="actualizarTablaPrestadores()">
                </div>
            </div>
        </div>

        <h4>Listado de Prestadores Activos</h4>
        <div id="prestadores-table-container">
            <table>
                <thead>
                    <tr>
                        <th>Foto</th>
                        <th>ID</th>
                        <th id="header-apellido" onclick="ordenarTablaPrestadores('apellido')">Nombre completo</th>
                        <th id="header-prestacion" onclick="ordenarTablaPrestadores('prestacion')">Prestación</th>
                        <th>Estado</th>
                        <th>Pacientes Asignados</th> 
                        <th>Obras sociales</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="prestadores-table-body">
                    </tbody>
            </table>
        </div>
    `;
    
    actualizarTablaPrestadores();
}



// ------------------- FUNCIONES DE GESTIÓN DE EQUIPAMIENTO Y COMODATO -------------------

const tiposEquipamiento = [
    "Silla de Ruedas", "Cama Ortopédica", "Colchón Antiescaras", 
    "Insumos Varios", "Concentrador de Oxígeno", "Aparato de Kinesiología"
];

// Función auxiliar para obtener el estado del comodato
function obtenerEstadoComodato(comodatoFin) {
    if (!comodatoFin) return { clase: 'status-vigente', texto: 'Sin Vencimiento' };
    
    const hoy = new Date().setHours(0, 0, 0, 0); 
    const fechaFin = new Date(comodatoFin + 'T00:00:00').getTime();
    const proxNDias = hoy + (DIAS_ALERTA_COMODATO * 24 * 60 * 60 * 1000);

    if (fechaFin < hoy) {
        return { clase: 'status-deshabilitado', texto: `VENCIDO: ${comodatoFin}` };
    } else if (fechaFin <= proxNDias) {
        return { clase: 'status-vencido', texto: `VENCE PRONTO: ${comodatoFin}` };
    } else {
        return { clase: 'status-vigente', texto: `Vigente hasta: ${comodatoFin}` };
    }
}

function filtrarPacientesPorEquipamiento() {
    // Solo lista pacientes que tienen CUALQUIER equipamiento asignado
    let data = pacientes.filter(p => p.equipamientoAsignado && p.equipamientoAsignado.length > 0);
    
    // Ordenar por Apellido
    data.sort((a, b) => a.apellido.localeCompare(b.apellido));

    return data;
}

function actualizarTablaEquipamiento() {
    const tablaBody = document.getElementById('equipamiento-table-body');
    if (!tablaBody) return; 

    const pacientesConEquipamiento = filtrarPacientesPorEquipamiento();

    let filas = pacientesConEquipamiento.map(p => {
        const equipamientoTags = p.equipamientoAsignado.map(e => `<span class="os-tag">${e}</span>`).join('');
        const estado = obtenerEstadoComodato(p.comodatoFin);
        
        // Usar verDocumento para el comodato
        const comodatoLink = p.comodatoAdjunto ? 
            `<a href="#" onclick="verDocumento('${p.comodatoAdjunto}', 'comodatos'); return false;" title="Ver Comodato" style="color: var(--verde-oscuro); display: block; margin-bottom: 5px; font-weight: 500;">
                <i class="fas fa-file-pdf"></i> **${p.comodatoAdjunto}** (Acceso Directo)
            </a>` :
            `<span style="color: var(--cancel-button-bg); display: block; margin-bottom: 5px;"><i class="fas fa-times-circle"></i> No hay adjunto</span>`;
        
        return `
            <tr>
                <td>${p.id}</td>
                <td>${p.apellido}, ${p.nombre}</td>
                <td>${p.dni}</td>
                <td>
                    ${p.comodatoFamiliar || 'N/A'}
                    <span class="status-tag ${estado.clase}" style="display: block; margin-top: 5px;">${estado.texto}</span>
                </td>
                <td>${(p.comodatoInicio || 'N/A')}</td>
                <td>${p.comodatoFin || 'Indefinido'}</td>
                <td>${equipamientoTags}</td>
                <td>
                    ${comodatoLink}
                    <button class="action-btn" title="Editar Equipamiento/Comodato" onclick="mostrarFormularioEquipamiento(document.getElementById('contenido'), ${p.id})">
                        <i class="fas fa-tools"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    if (!filas) filas = `<tr><td colspan="8" style="text-align:center;">No hay pacientes con equipamiento asignado actualmente.</td></tr>`;
    
    tablaBody.innerHTML = filas;
}

function mostrarFormularioEquipamiento(contenedor, idPaciente = null) {
    const isEditing = idPaciente !== null;
    let paciente = { 
        id: null, nombre: '', apellido: '', dni: '', equipamientoAsignado: [], 
        comodatoFamiliar: '', comodatoInicio: '', comodatoFin: '', comodatoAdjunto: ''
    };
    let mensaje = '';

    if (isEditing) {
        paciente = pacientes.find(p => p.id === idPaciente);
        if (!paciente) {
            alert('Paciente no encontrado.');
            mostrarListadoEquipamiento(contenedor);
            return;
        }
        mensaje = `Asignación para **${paciente.apellido}, ${paciente.nombre} (DNI: ${paciente.dni})**`;
    } else {
        mensaje = 'Asignar Equipamiento y Comodato a un Paciente Existente';
    }

    // Generar checkboxes para el equipamiento
    const equiposAsignados = paciente.equipamientoAsignado || [];
    const checkboxes = tiposEquipamiento.map(equipo => {
        const isChecked = equiposAsignados.includes(equipo);
        return `
            <div style="margin-bottom: 5px; display: flex; align-items: center;">
                <input type="checkbox" id="equipo-${equipo.replace(/\s/g, '')}" value="${equipo}" style="width: auto; margin-right: 10px; margin-top: 0;">
                <label for="equipo-${equipo.replace(/\s/g, '')}" style="display: inline; font-weight: 400; margin-top: 0;">${equipo}</label>
            </div>
        `;
    }).join('');

    contenedor.innerHTML = `
        <h3>Gestión de Equipamiento y Comodato</h3>
        <form id="formEquipamiento">
            <div class="form-header">${mensaje}</div>
            
            ${!isEditing ? 
                `<div>
                    <label for="select-paciente">Seleccione Paciente:</label>
                    <select id="select-paciente" required>
                        <option value="">Buscar y seleccionar paciente...</option>
                        ${pacientes.sort((a,b) => a.apellido.localeCompare(b.apellido)).map(p => 
                            `<option value="${p.id}">${p.apellido}, ${p.nombre} (DNI: ${p.dni})</option>`
                        ).join('')}
                    </select>
                </div>` 
                : ''}

            <label style="margin-top: 15px;">Equipamiento Asignado (Seleccione los ítems):</label>
            <div style="border: 1px solid var(--login-input-border); padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                ${checkboxes}
            </div>

            <div class="form-header">Datos del Comodato (Firma y Vigencia)</div>
            <label>Familiar que Firma el Comodato:</label>
            <input type="text" id="comodatoFamiliar" value="${paciente.comodatoFamiliar || ''}" placeholder="Nombre y Apellido del Familiar Responsable">

            <label>Fecha de Inicio del Comodato:</label>
            <input type="date" id="comodatoInicio" value="${paciente.comodatoInicio || ''}">

            <label>Fecha de Fin / Vencimiento (Opcional):</label>
            <input type="date" id="comodatoFin" value="${paciente.comodatoFin || ''}">
            
            <label>Adjuntar Comodato Firmado (PDF):</label>
            <input type="file" id="comodatoAdjuntoFile" accept="application/pdf">
            ${paciente.comodatoAdjunto ? 
                `<p style="font-size: 0.9em; margin-top: 5px;">Archivo actual: 
                    <a href="#" onclick="verDocumento('${paciente.comodatoAdjunto}', 'comodatos'); return false;" style="color: var(--verde-oscuro); font-weight: 500;">
                        <i class="fas fa-file-pdf"></i> **${paciente.comodatoAdjunto}** (Acceso Directo)
                    </a>
                </p>` :
                `<p style="font-size: 0.9em; color: var(--gris-oscuro);">No hay archivo adjunto.</p>`
            }
            <p style="font-size: 0.9em; color: var(--gris-oscuro);">* Al subir un nuevo archivo, el anterior será reemplazado.</p>

            <div class="form-buttons">
                <button type="button" onclick="mostrarListadoEquipamiento(document.getElementById('contenido'))">Cancelar</button>
                <button type="submit" class="create-button">Guardar Asignación</button>
            </div>
        </form>`;
    
    const form = document.getElementById("formEquipamiento");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const pacienteId = isEditing ? idPaciente : parseInt(document.getElementById("select-paciente").value);
        if (!pacienteId) {
            alert('Debe seleccionar un paciente.');
            return;
        }

        const pacienteIndex = pacientes.findIndex(p => p.id === pacienteId);
        if (pacienteIndex === -1) {
            alert('Error: Paciente no encontrado.');
            return;
        }

        // 1. Equipos Seleccionados
        const equiposSeleccionados = [];
        tiposEquipamiento.forEach(equipo => {
            const checkbox = document.getElementById(`equipo-${equipo.replace(/\s/g, '')}`);
            if (checkbox && checkbox.checked) {
                equiposSeleccionados.push(equipo);
            }
        });
        
        // 2. Archivo Adjunto (Simulación de subida)
        const fileInput = document.getElementById("comodatoAdjuntoFile");
        let adjuntoNombre = pacientes[pacienteIndex].comodatoAdjunto || "";

        if (fileInput.files.length > 0) {
            adjuntoNombre = fileInput.files[0].name; // Simula guardar el nombre del archivo subido
        }
        
        // 3. Datos de Comodato
        const comodatoData = {
            comodatoFamiliar: document.getElementById("comodatoFamiliar").value,
            comodatoInicio: document.getElementById("comodatoInicio").value,
            comodatoFin: document.getElementById("comodatoFin").value
        };
        
        // Actualizar el objeto paciente
        pacientes[pacienteIndex].equipamientoAsignado = equiposSeleccionados;
        pacientes[pacienteIndex].comodatoFamiliar = comodatoData.comodatoFamiliar;
        pacientes[pacienteIndex].comodatoInicio = comodatoData.comodatoInicio;
        pacientes[pacienteIndex].comodatoFin = comodatoData.comodatoFin;
        pacientes[pacienteIndex].comodatoAdjunto = adjuntoNombre; // Guardar el nombre del adjunto
        
        guardarPacientes(); // Guardar en localStorage

        mostrarListadoEquipamiento(document.getElementById("contenido"));
        alert(`Equipamiento y Comodato para ${pacientes[pacienteIndex].apellido}, ${pacientes[pacienteIndex].nombre} actualizado con éxito.`);
    });
}

function mostrarListadoEquipamiento(contenedor) {
    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>Control de Equipamiento Asignado y Comodatos</h3>
            <div>
                 <button class="nuevo-btn" onclick="mostrarFormularioEquipamiento(document.getElementById('contenido'))">+ Asignar Equipamiento</button>
            </div>
        </div>
        
        <div class="filter-area">
            <h4>Información de Comodatos</h4>
            <p>Se muestran **solo** los pacientes que tienen algún tipo de equipamiento asignado. El estado del comodato se indica en la columna "Familiar/Comodato" y se resalta su vencimiento.</p>
        </div>

        <h4>Pacientes con Equipamiento Activo</h4>
        <div id="equipamiento-table-container">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre completo</th>
                        <th>DNI</th>
                        <th>Familiar / Comodato</th> 
                        <th>Inicio</th>
                        <th>Vencimiento</th>
                        <th>Equipamiento Asignado</th> 
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="equipamiento-table-body">
                    </tbody>
            </table>
        </div>
    `;
    
    actualizarTablaEquipamiento();
}

// ------------------- FUNCIONES DE GESTIÓN DE ADMINISTRADORES -------------------

function formatDateTime(dateTimeString) {
    if (!dateTimeString) return 'N/A';
    // Formatea el string "YYYY-MM-DDTHH:MM:SS" a un formato más legible
    const date = new Date(dateTimeString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString('es-AR', {hour: '2-digit', minute:'2-digit'});
}

function filtrarYOrdenarAdmin(filterNombre = '', filterPuesto = '') {
    const nombreLower = filterNombre.toLowerCase();
    const puestoLower = filterPuesto.toLowerCase();

    let data = administradores.filter(a => {
        const nombreCompleto = `${a.nombre} ${a.apellido}`.toLowerCase();
        const coincideNombre = !nombreLower || nombreCompleto.includes(nombreLower);
        const coincidePuesto = !puestoLower || a.puesto.toLowerCase().includes(puestoLower);
        return coincideNombre && coincidePuesto;
    });

    data.sort((a, b) => {
        let valA = a[currentSortAdmin.column].toString().toLowerCase();
        let valB = b[currentSortAdmin.column].toString().toLowerCase();

        if (valA < valB) return currentSortAdmin.direction === 'asc' ? -1 : 1;
        if (valA > valB) return currentSortAdmin.direction === 'asc' ? 1 : -1;
        return 0;
    });

    return data;
}

function ordenarTablaAdmin(columna) {
    if (currentSortAdmin.column === columna) {
        currentSortAdmin.direction = currentSortAdmin.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortAdmin.column = columna;
        currentSortAdmin.direction = 'asc';
    }
    actualizarTablaAdmin();
}

function actualizarTablaAdmin() {
    const filterNombre = document.getElementById('filter-admin-nombre')?.value || '';
    const filterPuesto = document.getElementById('filter-admin-puesto')?.value || '';
    const tablaBody = document.getElementById('admin-table-body');
    
    if (!tablaBody) return; 

    const administradoresFiltrados = filtrarYOrdenarAdmin(filterNombre, filterPuesto);

    let filas = administradoresFiltrados.map(a => {
        const fechaCreacion = formatDateTime(a.creacion);
        
        return `
            <tr>
                <td>${a.id}</td>
                <td>${a.apellido}, ${a.nombre}</td>
                <td><span class="os-tag">${a.puesto}</span></td>
                <td>${a.correo}</td>
                <td>${fechaCreacion}</td>
                <td>
                    <button class="action-btn" title="Editar" onclick="mostrarFormularioAdmin(document.getElementById('contenido'), ${a.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Eliminar" onclick="eliminarAdmin(${a.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    if (!filas) filas = `<tr><td colspan="6" style="text-align:center;">No se encontraron administradores con esos criterios.</td></tr>`;
    
    tablaBody.innerHTML = filas;

    document.querySelectorAll('#admin-table-container th').forEach(th => th.classList.remove('sorted-asc', 'sorted-desc'));
    const activeHeader = document.getElementById(`header-admin-${currentSortAdmin.column}`);
    if (activeHeader) {
        activeHeader.classList.add(currentSortAdmin.direction === 'asc' ? 'sorted-asc' : 'sorted-desc');
    }
}

function eliminarAdmin(id) {
    if (confirm('¿Está seguro de que desea eliminar este usuario administrador?')) {
        administradores = administradores.filter(a => a.id !== id);
        guardarAdmin();
        actualizarTablaAdmin();
        alert('Usuario administrador eliminado con éxito.');
    }
}

function mostrarFormularioAdmin(contenedor, idAdmin = null) {
    
    const isEditing = idAdmin !== null;
    const admin = isEditing ? administradores.find(a => a.id === idAdmin) : {};
    const buttonText = isEditing ? 'Guardar Cambios' : 'Crear Usuario';

    // Opciones de Puesto
    const opcionesPuesto = puestosEmpresa.map(p => `<option value="${p}" ${p === admin.puesto ? 'selected' : ''}>${p}</option>`).join('');

    contenedor.innerHTML = `
        <h3>${isEditing ? 'Editar Usuario Administrador (ID: ' + idAdmin + ')' : 'Nuevo Usuario Administrador'}</h3>
        <form id="formAdmin">
            <div class="form-header">Datos del Usuario Interno</div>
            <label>Apellido:</label>
            <input type="text" id="apellido" value="${admin.apellido || ''}" required>
            <label>Nombre:</label>
            <input type="text" id="nombre" value="${admin.nombre || ''}" required>
            <label>Correo Electrónico:</label>
            <input type="email" id="correo" value="${admin.correo || ''}" required>
            <label>Puesto en la Empresa:</label>
            <select id="puesto" required>
                <option value="">Seleccionar puesto...</option>
                ${opcionesPuesto}
            </select>
            
            ${!isEditing ? `
                <label>Contraseña (Inicial):</label>
                <input type="password" id="contraseña" required>
            ` : ''}

            <div class="form-buttons">
                <button type="button" onclick="mostrarListadoAdmin(document.getElementById('contenido'))">Cancelar</button>
                <button type="submit" class="create-button">${buttonText}</button>
            </div>
        </form>`;
    
    const form = document.getElementById("formAdmin");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const data = {
            nombre: document.getElementById("nombre").value,
            apellido: document.getElementById("apellido").value,
            correo: document.getElementById("correo").value,
            puesto: document.getElementById("puesto").value,
        };

        if (isEditing) {
            const index = administradores.findIndex(a => a.id === idAdmin);
            if (index !== -1) {
                administradores[index] = { ...administradores[index], ...data };
            }
        } else {
            const nuevo = {
              id: administradores.length > 0 ? Math.max(...administradores.map(a => a.id)) + 1 : 1001, 
              ...data,
              // Usar toISOString para almacenar una cadena uniforme que incluye la hora.
              creacion: new Date().toISOString() 
            };
            administradores.push(nuevo);
        }

        guardarAdmin();
        mostrarListadoAdmin(document.getElementById("contenido"));
        alert(`Usuario administrador ${isEditing ? 'actualizado' : 'creado'} con éxito.`);
    });
}

function mostrarListadoAdmin(contenedor) {
    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>Gestión de Usuarios Administradores Internos 🧑‍💼</h3>
            <div>
                <button class="nuevo-btn" onclick="mostrarFormularioAdmin(document.getElementById('contenido'))">+ Nuevo Usuario</button>
            </div>
        </div>
        
        <div class="filter-area">
            <h4>Filtrar</h4>
            <div class="filter-controls">
                <div>
                    <label for="filter-admin-nombre">Nombre o Apellido</label>
                    <input type="text" id="filter-admin-nombre" oninput="actualizarTablaAdmin()">
                </div>
                <div>
                    <label for="filter-admin-puesto">Puesto</label>
                    <input type="text" id="filter-admin-puesto" oninput="actualizarTablaAdmin()">
                </div>
            </div>
        </div>

        <h4>Usuarios del Sistema</h4>
        <div id="admin-table-container">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th id="header-admin-apellido" onclick="ordenarTablaAdmin('apellido')">Nombre completo</th>
                        <th id="header-admin-puesto" onclick="ordenarTablaAdmin('puesto')">Puesto</th>
                        <th id="header-admin-correo" onclick="ordenarTablaAdmin('correo')">Correo</th>
                        <th id="header-admin-creacion" onclick="ordenarTablaAdmin('creacion')">Fecha de Creación</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="admin-table-body">
                    </tbody>
            </table>
        </div>
    `;
    
    actualizarTablaAdmin();
}

// ------------------- FUNCIONES DE GESTIÓN DE CONFIGURACIÓN (NUEVO MÓDULO) -------------------

// --- Sub-módulo: Lógica de Alertas Críticas ---

function obtenerAlertasSistema() {
    let alertas = [];

    // --- REGLAS DE VALIDACIÓN DE PACIENTES ---
    pacientes.forEach(p => {
        // 1. Falta de Prestador Activo Asignado
        const prestadorNombre = buscarPrestadorPorPrestacion(p.prestacionAsignada);
        if (prestadorNombre === 'Sin Prestador Activo') {
             alertas.push({
                pacienteId: p.id,
                nombreCompleto: `${p.apellido}, ${p.nombre}`,
                estadoTexto: '⚠️ Sin Prestador Activo',
                detalle: `El servicio "${p.prestacionAsignada || 'N/A'}" no tiene un prestador Habilitado.`,
                clase: 'naranja',
                modulo: 'pacientes'
             });
        }
        
        // 2. Falta de Información Crítica (DNI / Teléfono)
        if (!p.dni || !p.telefono || !p.domicilio) {
            alertas.push({
                pacienteId: p.id,
                nombreCompleto: `${p.apellido}, ${p.nombre}`,
                estadoTexto: '❌ Datos Personales Incompletos',
                detalle: `Faltan datos de contacto/identificación (DNI, Teléfono o Domicilio).`,
                clase: 'rojo',
                modulo: 'pacientes'
            });
        }
    });


    // --- REGLAS DE VALIDACIÓN DE PRESTADORES ---
    prestadores.forEach(p => {
        // 1. Prestador Deshabilitado
        if (p.estado === 'Deshabilitado') {
             alertas.push({
                prestadorId: p.id,
                nombreCompleto: `${p.apellido}, ${p.nombre}`,
                estadoTexto: '⛔ Prestador Deshabilitado',
                detalle: `El prestador está Deshabilitado y no puede recibir nuevos pacientes.`,
                clase: 'rojo',
                modulo: 'prestadores'
             });
        }

        // 2. Falta de Datos Críticos (Matrícula / Teléfono)
        if (!p.matricula || !p.telefono) {
             alertas.push({
                prestadorId: p.id,
                nombreCompleto: `${p.apellido}, ${p.nombre}`,
                estadoTexto: '⚠️ Datos Críticos Faltantes',
                detalle: `Faltan Matrícula y/o Teléfono de contacto.`,
                clase: 'naranja',
                modulo: 'prestadores'
             });
        }
    });


    // --- REGLAS DE ALERTA DE COMODATO (EXISTENTE) ---
    pacientes.forEach(paciente => {
        const { clase, texto } = obtenerEstadoComodato(paciente.comodatoFin);
        
        if (clase === 'status-deshabilitado' || clase === 'status-vencido') {
            const colorClase = clase === 'status-deshabilitado' ? 'rojo' : 'naranja';

            alertas.push({
                pacienteId: paciente.id,
                nombreCompleto: `${paciente.apellido}, ${paciente.nombre}`,
                estadoTexto: `🚨 Comodato ${clase === 'status-deshabilitado' ? 'VENCIDO' : 'PRÓXIMO A VENCER'}`,
                detalle: `Finalización: ${paciente.comodatoFin || 'N/A'}`,
                clase: colorClase,
                modulo: 'equipamiento'
            });
        }
    });

    return alertas;
}

function generarPanelAlertas(alertas) {
    let filas = '';
    
    if (alertas.length === 0) {
        filas = `<tr><td colspan="4" style="text-align: center; color: var(--verde-oscuro); font-style: italic;">El sistema se encuentra en óptimas condiciones, sin alertas críticas ni datos faltantes.</td></tr>`;
    } else {
         filas = alertas.map(alerta => {
             let accionHTML = '';
             let accionFuncion = '';

             // Define la acción de gestión basada en el módulo afectado
             if (alerta.modulo === 'pacientes' || alerta.modulo === 'equipamiento') {
                 accionFuncion = `mostrarFormularioPaciente(document.getElementById('contenido'), ${alerta.pacienteId})`;
                 accionHTML = `<i class="fas fa-edit"></i> Gestionar Paciente`;
             } else if (alerta.modulo === 'prestadores') {
                 accionFuncion = `mostrarFormularioPrestador(document.getElementById('contenido'), ${alerta.prestadorId})`;
                 accionHTML = `<i class="fas fa-edit"></i> Gestionar Prestador`;
             }
             
             // Mapeo de clases a colores para la interfaz de alerta (se ajusta la clase para el badge)
             const badgeClase = alerta.clase === 'rojo' ? 'rojo' : 'naranja';


             return `
                <tr>
                    <td>${alerta.nombreCompleto}</td>
                    <td>
                        <span class="status-badge ${badgeClase}">${alerta.estadoTexto}</span>
                    </td>
                    <td>${alerta.detalle}</td>
                    <td>
                        <button class="action-btn" title="Gestionar" onclick="${accionFuncion}">
                            ${accionHTML}
                        </button>
                    </td>
                </tr>
             `;
         }).join('');
    }


    return `
        <div class="alerta-panel">
            <h4>🚨 Panel de Alertas Críticas del Sistema (${alertas.length} alertas)</h4>
            <p style="font-size: 0.9em; margin-bottom: 10px;">El sistema verifica datos incompletos (rojo) y alertas inminentes (naranja), además de vencimiento de comodatos.</p>
            <div id="alertas-list-table">
                <table style="width: 100%; margin-top: 5px;">
                    <thead>
                        <tr>
                            <th>Entidad</th>
                            <th>Estado de Alerta</th>
                            <th>Detalle</th>
                            <th>Acción Rápida</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filas}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// --- Sub-módulo: Configuración del Umbral ---

function mostrarConfiguracionUmbrales() {
    return `
        <div class="filter-area" style="max-width: none; margin-top: 20px;">
            <h4>🔧 Configuración de Umbrales</h4>
            <form id="formUmbrales">
                <label for="diasAlerta" style="font-weight: 500;">Días de Anticipación para Alerta de Comodatos (Actual: ${DIAS_ALERTA_COMODATO} días):</label>
                <input type="number" id="diasAlerta" value="${DIAS_ALERTA_COMODATO}" min="1" required>
                <p style="font-size: 0.9em; margin-top: 5px;">* El sistema marcará un comodato como "VENCE PRONTO" si faltan menos de esta cantidad de días.</p>
                
                <div class="form-buttons" style="justify-content: flex-start; margin-top: 15px;">
                    <button type="submit" class="nuevo-btn">
                        <i class="fas fa-save"></i> Guardar Umbral
                    </button>
                </div>
            </form>
        </div>
    `;
}

function inicializarFormularioUmbrales() {
    const form = document.getElementById('formUmbrales');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const input = document.getElementById('diasAlerta');
        const nuevoValor = parseInt(input.value);

        if (nuevoValor > 0) {
            DIAS_ALERTA_COMODATO = nuevoValor;
            guardarConfig(); // Guardar el nuevo valor en localStorage
            alert(`Umbral de alerta actualizado a ${nuevoValor} días. Se actualizará la lista de alertas.`);
            mostrarVentana(null, 'config'); // Recargar el módulo para aplicar los cambios y ver las nuevas alertas
        } else {
            alert('El valor debe ser un número positivo.');
            input.value = DIAS_ALERTA_COMODATO;
        }
    });
}

// --- Sub-módulo: Gestión de Puestos de Empresa ---

function actualizarTablaPuestos() {
    const tablaBody = document.getElementById('puestos-table-body');
    if (!tablaBody) return;
    guardarConfig(); // Guarda la lista de puestos si se ha modificado

    let filas = puestosEmpresa.map((puesto, index) => {
        return `
            <tr>
                <td>${index + 1}</td>
                <td>${puesto}</td>
                <td>
                    <button class="action-btn" title="Editar Puesto" onclick="agregarEditarPuesto(${index}, '${puesto}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Eliminar Puesto" onclick="eliminarPuesto(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    tablaBody.innerHTML = filas;
}

function agregarEditarPuesto(index = null, puestoAnterior = null) {
    const nuevoNombre = prompt(
        index !== null ? `Editar Puesto "${puestoAnterior}":` : 'Ingrese el nombre del nuevo Puesto:'
    );

    if (nuevoNombre && nuevoNombre.trim()) {
        const nombreLimpio = nuevoNombre.trim();
        if (index !== null) {
            // Edición
            puestosEmpresa[index] = nombreLimpio;
            alert(`Puesto actualizado a: ${nombreLimpio}`);
        } else {
            // Adición
            puestosEmpresa.push(nombreLimpio);
            alert(`Puesto agregado: ${nombreLimpio}`);
        }
        actualizarTablaPuestos();
        guardarConfig();
    }
}

function eliminarPuesto(index) {
    if (confirm(`¿Está seguro de eliminar el puesto "${puestosEmpresa[index]}"? Esto afectará a los administradores que lo tengan asignado.`)) {
        puestosEmpresa.splice(index, 1);
        alert('Puesto eliminado.');
        actualizarTablaPuestos();
        guardarConfig();
    }
}

// --- Funciones de Estadísticas ---

function obtenerEstadisticas() {
    const totales = {
        pacientes: pacientes.length,
        prestadores: prestadores.filter(p => p.estado === 'Habilitado').length,
        sinPrestador: pacientes.filter(p => buscarPrestadorPorPrestacion(p.prestacionAsignada) === 'Sin Prestador Activo').length
    };
    
    const conteoObras = pacientes.reduce((acc, p) => {
        const os = p.obraSocial || 'Sin OS';
        acc[os] = (acc[os] || 0) + 1;
        return acc;
    }, {});

    const datosObras = Object.keys(conteoObras).map(os => ({
        label: os,
        count: conteoObras[os],
        percent: ((conteoObras[os] / totales.pacientes) * 100).toFixed(1)
    }));
    
    // Asignar colores fijos para la simulación
    const colores = {
        'PAMI': '#009688', // Teal
        'OSDE': '#42a5f5', // Blue
        'Particular': '#ffb300', // Amber
        'I.P.S.S.T.': '#8e24aa', // Purple
        'Sin OS': '#757575', // Gray
        'PRIS - Si.Pro.Sa.': '#c62828' // Red
    };
    
    const datosGrafico = datosObras.map(d => ({
        ...d,
        color: colores[d.label] || '#4db6ac' // Default color
    }));
    
    return { totales, datosGrafico };
}

function generarPanelEstadisticas() {
    const { totales, datosGrafico } = obtenerEstadisticas();
    const pacientesSinPrestador = totales.sinPrestador > 0 ? `<span style="color: var(--rojo-deshabilitado); font-weight: 700;">${totales.sinPrestador}</span>` : totales.sinPrestador;

    return `
        <div class="dashboard-resumen">
            <div class="resumen-card" style="border-left: 5px solid var(--color-paciente);">
                <h4>Pacientes Totales</h4>
                <span class="resumen-count" style="color: var(--color-paciente);">${totales.pacientes}</span>
                <img src="assets/img-cards/pacientes.png" class="card-icon" alt="Pacientes">
            </div>
            <div class="resumen-card" style="border-left: 5px solid var(--color-prestador);">
                <h4>Prestadores Activos</h4>
                <span class="resumen-count" style="color: var(--color-prestador);">${totales.prestadores}</span>
                <img src="assets/img-cards/prestadores-activos.png" class="card-icon" alt="Prestadores">
            </div>
            <div class="resumen-card" style="border-left: 5px solid var(--rojo-deshabilitado);">
                <h4>Pacientes Sin Prestador</h4>
                <span class="resumen-count" style="color: var(--rojo-deshabilitado);">${pacientesSinPrestador}</span>
                <img src="assets/img-cards/advertencia.png" class="card-icon" alt="Sin prestador">
            </div>
            
            <div class="resumen-card chart-container" style="flex: 2; border-left: 5px solid #ffb300; min-width: 350px; justify-content: space-around;">
                <div style="flex: 1;">
                    <h4 class="chart-title">Pacientes por Obra Social (%)</h4>
                    <div class="chart-circle" id="os-chart"></div>
                </div>
                <div class="chart-legend" id="os-legend"></div>
            </div>
        </div>
        
    `;
}

// Simulación de Gráfico Circular (Doughnut Chart) usando CSS Conic-Gradient
function renderizarGraficos() {
    const { datosGrafico } = obtenerEstadisticas();
    const chartDiv = document.getElementById('os-chart');
    const legendDiv = document.getElementById('os-legend');
    
    if (!chartDiv || !legendDiv) return;

    let gradientCSS = 'conic-gradient(';
    let startAngle = 0;
    let legendHTML = '';

    if (datosGrafico.length === 0) {
         gradientCSS = 'conic-gradient(#ccc 0% 100%)';
         legendHTML = '<p>No hay datos de Obra Social.</p>';
    } else {
        datosGrafico.forEach((item, index) => {
            const angle = parseFloat(item.percent);
            const endAngle = startAngle + angle;

            gradientCSS += `${item.color} ${startAngle}% ${endAngle}%`;
            if (index < datosGrafico.length - 1) {
                gradientCSS += ', ';
            }

            legendHTML += `
                <div class="legend-item">
                    <div><span class="legend-dot" style="background-color: ${item.color};"></span>${item.label}</div>
                    <strong>${item.percent}%</strong>
                </div>
            `;
            startAngle = endAngle;
        });
        gradientCSS += ')';
    }

    chartDiv.style.background = gradientCSS;
    chartDiv.style.borderRadius = '50%';
    legendDiv.innerHTML = legendHTML;
}

// ------------------- FUNCIÓN PRINCIPAL DEL MÓDULO DE CONFIGURACIÓN -------------------

function mostrarListadoConfig(contenedor) {
    const alertasCriticas = obtenerAlertasSistema();

    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>⚙️ Centro de Configuración y Herramientas del Sistema</h3>
        </div>
        
        ${generarPanelAlertas(alertasCriticas)}
        
        ${mostrarConfiguracionUmbrales()}

        <div class="filter-area" style="max-width: none; margin-top: 20px;">
            <h4>Gestión de Puestos de Empresa</h4>
            <p>Define los roles disponibles para la asignación de usuarios administradores.</p>
            
            <div class="top-bar" style="margin: 10px 0 20px 0; border-top: 1px solid #ccc; padding-top: 10px; justify-content: space-between;">
                 <span style="font-weight: 500; align-self: center;">Puestos Activos: ${puestosEmpresa.length}</span>
                 <button class="nuevo-btn" onclick="agregarEditarPuesto()">
                     <i class="fas fa-plus"></i> Añadir Nuevo Puesto
                 </button>
            </div>

            <div id="puestos-table-container">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Puesto/Rol</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="puestos-table-body">
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    // Inicializar funcionalidades del módulo
    inicializarFormularioUmbrales(); 
    actualizarTablaPuestos();
}


// ------------------- FUNCIONES DE INFORMES -------------------

function generarInformePrestador(prestadorId) {
    const prestador = prestadores.find(p => p.id === prestadorId);
    if (!prestador) return;

    const pacientesVinculados = obtenerPacientesAsignados(prestador.prestacion);
    
    let informe = '';
    informe += '==================================================\n';
    informe += '       INFORME DE SEGUIMIENTO - ARCIS SALUD       \n';
    informe += '==================================================\n\n';
    
    // Sección de Prestador
    informe += '>>> DATOS DEL PRESTADOR <<<\n';
    informe += `NOMBRE COMPLETO: ${prestador.apellido}, ${prestador.nombre}\n`;
    informe += `ID DE PRESTADOR: ${prestador.id}\n`;
    informe += `MATRÍCULA:       ${prestador.matricula || 'N/A'}\n`;
    informe += `TELÉFONO:        ${prestador.telefono || 'N/A'}\n`;
    informe += `PRESTACIÓN CLAVE: ${prestador.prestacion}\n`;
    informe += `ESTADO:          ${prestador.estado}\n`;
    informe += `OBRAS SOCIALES:  ${(Array.isArray(prestador.obrasSociales) ? prestador.obrasSociales.join(', ') : prestador.obraSocial) || 'N/A'}\n`;
    informe += '--------------------------------------------------\n\n';

    // Sección de Pacientes
    informe += `>>> PACIENTES ASIGNADOS (${pacientesVinculados.length} en total) <<<\n`;
    
    if (pacientesVinculados.length === 0) {
         informe += 'No hay pacientes activos actualmente vinculados a esta prestación.\n';
    } else {
        pacientesVinculados.forEach((p, index) => {
            informe += `\n--- Paciente N° ${index + 1} ---\n`;
            informe += `NOMBRE:     ${p.apellido}, ${p.nombre}\n`;
            informe += `DNI:        ${p.dni}\n`;
            informe += `AFILIADO N°: ${p.afiliado || 'N/A'}\n`;
            informe += `OBRA SOCIAL: ${p.obraSocial}\n`;
            informe += `DOMICILIO:  ${p.domicilio || 'Sin datos'}\n`;
            informe += `INFO ADIC.: ${p.infoAdicional || 'N/A'}\n`;
            informe += `EQUIPAMIENTO: ${(p.equipamientoAsignado || []).join(', ') || 'Ninguno'}\n`;
            informe += `COMODATO FIRMA: ${p.comodatoFamiliar || 'N/A'}\n`;
            informe += `COMODATO VENCE: ${p.comodatoFin || 'Indefinido'}\n`;
        });
    }
    informe += '\n==================================================\n';
    informe += `Generado el: ${new Date().toLocaleString()}\n`;

    document.getElementById('informe-contenido').innerText = informe;
    document.getElementById('informe-name').innerText = `Informe de Seguimiento: ${prestador.apellido}, ${prestador.nombre}`;
}

function descargarInforme() {
    const contenido = document.getElementById('informe-contenido').innerText;
    const prestadorNombre = document.getElementById('informe-name').innerText.replace('Informe de Seguimiento: ', '').replace(/[^a-zA-Z0-9]/g, '_');
    
    if (!contenido || contenido.includes('Seleccione un prestador')) {
        alert('Primero debe seleccionar y generar un informe de prestador.');
        return;
    }

    // Descarga como archivo .txt (compatible con Word/bloc de notas)
    const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    link.setAttribute("href", url);
    link.setAttribute("download", `Informe_Prestador_${prestadorNombre}.txt`); 
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert("Informe descargado con éxito. (Se recomienda abrir el archivo .txt con Word para ajustar el formato si es necesario).");
}

function mostrarListadoInformes(contenedor) {
    
    const prestadoresHabilitados = prestadores.filter(p => p.estado === 'Habilitado').sort((a, b) => a.apellido.localeCompare(b.apellido));

    let listaHTML = prestadoresHabilitados.map(p => 
        `<li onclick="generarInformePrestador(${p.id}); document.querySelectorAll('.prestador-selector li').forEach(li => li.classList.remove('selected')); this.classList.add('selected');">
            ${p.apellido}, ${p.nombre} (${p.prestacion})
        </li>`
    ).join('');

    if (prestadoresHabilitados.length === 0) {
         listaHTML = '<li>No hay prestadores habilitados para generar informes.</li>';
    }

    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>Generador de Informes de Seguimiento</h3>
        </div>
        
        <div class="informe-container">
            
            <div class="prestador-selector">
                <h4>Seleccione un Prestador:</h4>
                <ul style="padding-left: 0;">${listaHTML}</ul>
            </div>

            <div class="informe-viewer">
                <h4 id="informe-name">Seleccione un prestador para generar el informe.</h4>
                
                <div style="text-align: right; margin-bottom: 10px;">
                    <button class="nuevo-btn" onclick="descargarInforme()">
                        Descargar Informe (TXT) <i class="fas fa-download"></i>
                    </button>
                </div>
                
                <div id="informe-contenido">
                    [El contenido detallado del informe del prestador y sus pacientes asignados aparecerá aquí. Utilice el botón "Descargar" para guardar el texto.]
                </div>
            </div>

        </div>
    `;
}

// ------------------- FUNCIONES DE GESTIÓN DE OBRAS SOCIALES -------------------

function eliminarObra(id) {
    if (confirm('¿Está seguro de que desea eliminar esta Obra Social? Esto podría afectar a pacientes y prestadores asociados.')) {
        obrasSocialesData = obrasSocialesData.filter(o => o.id !== id);
        guardarObras();
        actualizarTablaObras();
        alert('Obra Social eliminada con éxito.');
    }
}

function filtrarYOrdenarObras(filterNombre = '') {
    const nombreLower = filterNombre.toLowerCase();

    let data = obrasSocialesData.filter(o => {
        const coincideNombre = !nombreLower || o.nombre.toLowerCase().includes(nombreLower) || o.nombreCorto.toLowerCase().includes(nombreLower);
        return coincideNombre;
    });

    data.sort((a, b) => {
        let valA = a[currentSortObras.column].toString().toLowerCase();
        let valB = b[currentSortObras.column].toString().toLowerCase();

        if (valA < valB) return currentSortObras.direction === 'asc' ? -1 : 1;
        if (valA > valB) return currentSortObras.direction === 'asc' ? 1 : -1;
        return 0;
    });

    return data;
}

function ordenarTablaObras(columna) {
    if (currentSortObras.column === columna) {
        currentSortObras.direction = currentSortObras.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortObras.column = columna;
        currentSortObras.direction = 'asc';
    }
    actualizarTablaObras();
}

function mostrarFormularioObra(contenedor, idObra = null) {
    
    const isEditing = idObra !== null;
    const obra = isEditing ? obrasSocialesData.find(o => o.id === idObra) : {};
    const buttonText = isEditing ? 'Guardar Cambios' : 'Guardar Obra Social';

    contenedor.innerHTML = `
        <h3>${isEditing ? 'Editar Obra Social (ID: ' + idObra + ')' : 'Registro de Obra Social'}</h3>
        <form id="formObra">
            <div class="form-header">Datos de la Obra Social</div>
            <label>Nombre Completo:</label>
            <input type="text" id="nombreCompleto" value="${obra.nombre || ''}" placeholder="Ej: PAMI (Instituto Nacional...)" required>
            <label>Nombre Corto / Sigla:</label>
            <input type="text" id="nombreCorto" value="${obra.nombreCorto || ''}" placeholder="Ej: PAMI" required>
            <label>Teléfono de Contacto:</label>
            <input type="tel" id="contacto" value="${obra.contacto || ''}" placeholder="Ej: 0800-555-1234">
            
            <label>Estado:</label>
            <select id="estado">
                <option value="Habilitada" ${obra.estado === 'Habilitada' ? 'selected' : ''}>Habilitada</option>
                <option value="Deshabilitada" ${obra.estado === 'Deshabilitada' ? 'selected' : ''}>Deshabilitada</option>
            </select>
            
            <div class="form-buttons">
                <button type="button" onclick="mostrarListadoObras(document.getElementById('contenido'))">Cancelar</button>
                <button type="submit" class="create-button">${buttonText}</button>
            </div>
        </form>`;
    
    const form = document.getElementById("formObra");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const data = {
            nombre: document.getElementById("nombreCompleto").value,
            nombreCorto: document.getElementById("nombreCorto").value,
            contacto: document.getElementById("contacto").value,
            estado: document.getElementById("estado").value,
        };

        if (isEditing) {
            const index = obrasSocialesData.findIndex(o => o.id === idObra);
            if (index !== -1) {
                obrasSocialesData[index] = { id: idObra, ...data };
            }
        } else {
            const nuevo = {
                id: obrasSocialesData.length > 0 ? Math.max(...obrasSocialesData.map(o => o.id)) + 1 : 1,
                ...data
            };
            obrasSocialesData.push(nuevo);
        }

        guardarObras();
        mostrarListadoObras(document.getElementById("contenido"));
        alert(`Obra Social ${isEditing ? 'actualizada' : 'creada'} con éxito.`);
    });
}

function actualizarTablaObras() {
    const filterNombre = document.getElementById('filter-obra-nombre')?.value || '';
    const tablaBody = document.getElementById('obras-table-body');
    
    if (!tablaBody) return; 

    const obrasFiltradas = filtrarYOrdenarObras(filterNombre);

    let filas = obrasFiltradas.map(o => {
        const estadoTexto = o.estado || "Deshabilitada";
        const estadoClase = estadoTexto === 'Habilitada' ? 'status-habilitado' : 'status-deshabilitada';
        
        // Conteo de pacientes por Obra Social
        const pacientesCount = obtenerPacientesPorObraSocial(o.nombreCorto).length; 

        return `
            <tr>
                <td>${o.id}</td>
                <td>${o.nombreCorto}</td>
                <td>${o.nombre}</td>
                <td>${o.contacto || 'N/A'}</td>
                <td>
                    <span class="status-tag ${estadoClase}">
                        ${estadoTexto}
                    </span>
                </td>
                
                <td>
                    <div class="dropdown-pacientes" style="min-width: 150px; display: inline-block;">
                        <button class="action-btn dropdown-toggle" type="button" 
                                onclick="document.getElementById('dropdown-${o.id}').classList.toggle('show')">
                            ${pacientesCount} Pacientes <i class="fas fa-caret-down"></i>
                        </button>
                        <div id="dropdown-${o.id}" class="dropdown-menu">
                            <a href="#" onclick="verPacientesPorObraSocial('${o.nombreCorto}')">
                                <i class="fas fa-eye"></i> Ver listado (Alerta)
                            </a>
                            <a href="#" onclick="exportarPacientesPorObraSocial('${o.nombreCorto}')">
                                <i class="fas fa-file-excel"></i> Exportar Excel
                            </a>
                        </div>
                    </div>
                </td>
                
                <td>
                    <button class="action-btn" title="Editar" onclick="mostrarFormularioObra(document.getElementById('contenido'), ${o.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Eliminar" onclick="eliminarObra(${o.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    // Se cambió el colspan a 7 para incluir la nueva columna
    if (!filas) filas = `<tr><td colspan="7" style="text-align:center;">No se encontraron Obras Sociales con esos criterios.</td></tr>`;
    
    tablaBody.innerHTML = filas;

    document.querySelectorAll('#obras-table-container th').forEach(th => th.classList.remove('sorted-asc', 'sorted-desc'));
    const activeHeader = document.getElementById(`header-obra-${currentSortObras.column}`);
    if (activeHeader) {
        activeHeader.classList.add(currentSortObras.direction === 'asc' ? 'sorted-asc' : 'sorted-desc');
    }
}


function mostrarListadoObras(contenedor) {
    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>Listado de Obras Sociales</h3>
            <div>
                <button class="nuevo-btn" onclick="mostrarFormularioObra(document.getElementById('contenido'))">+ Nueva Obra Social</button>
            </div>
        </div>
        
        <div class="filter-area">
            <h4>Filtrar</h4>
            <div class="filter-controls">
                <div>
                    <label for="filter-obra-nombre">Nombre o Sigla</label>
                    <input type="text" id="filter-obra-nombre" oninput="actualizarTablaObras()">
                </div>
                <div style="flex: 2;"></div>
            </div>
        </div>

        <h4>Obras Sociales Registradas</h4>
        <div id="obras-table-container">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th id="header-obra-nombreCorto" onclick="ordenarTablaObras('nombreCorto')">Sigla</th>
                        <th id="header-obra-nombre" onclick="ordenarTablaObras('nombre')">Nombre Completo</th>
                        <th>Contacto</th>
                        <th>Estado</th>
                        <th>Pacientes Asignados</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody id="obras-table-body">
                    </tbody>
            </table>
        </div>
    `;
    
    actualizarTablaObras();
}

// ------------------- LÓGICA DEL MÓDULO DE TURNERO (AJUSTADA A LA GRILLA) -------------------

const DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const INTERVALO_MINUTOS = 15;
const HORAS_LABORABLES = [8, 17]; // De 8:00 a 17:00

// Genera un array de horas en intervalos de 15 minutos (08:00, 08:15, 08:30, ...)
function generarHoras() {
    const horas = [];
    for (let h = HORAS_LABORABLES[0]; h < HORAS_LABORABLES[1]; h++) {
        for (let m = 0; m < 60; m += INTERVALO_MINUTOS) {
            const horaStr = String(h).padStart(2, '0');
            const minStr = String(m).padStart(2, '0');
            horas.push(`${horaStr}:${minStr}`);
        }
    }
    return horas;
}

const HORARIOS_DISPONIBLES = generarHoras();

function obtenerEspecialistas(especialidad) {
    // Si especialidad es 'Todos', devuelve todos los especialistas de salud mental
    if (especialidad === 'Todos') {
        return especialistasSaludMental;
    }
    return especialistasSaludMental.filter(e => e.especialidad === especialidad);
}

function esTurnoDisponible(fecha, hora, especialistaId) {
    return !turnos.some(t => 
        t.fecha === fecha && 
        t.hora === hora && 
        t.especialistaId === especialistaId
    );
}

function obtenerInfoTurno(fecha, hora, especialistaId) {
    return turnos.find(t => 
        t.fecha === fecha && 
        t.hora === hora && 
        t.especialistaId === especialistaId
    ) || null;
}

function obtenerEspecialistaPorId(id) {
    return especialistasSaludMental.find(e => e.id === id);
}

function generarCabeceraTurnero(dias) {
    let html = '<th>Hora</th>';
    dias.forEach(d => {
        html += `<th>${DIAS_SEMANA[d.getDay()]} (${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')})</th>`;
    });
    return `<thead><tr>${html}</tr></thead>`;
}

function generarCuerpoTurnero(dias, especialidadFiltro) {
    let html = '<tbody>';
    
    // Filtra los especialistas según la selección del usuario
    const especialistasFiltrados = obtenerEspecialistas(especialidadFiltro);

    HORARIOS_DISPONIBLES.forEach(hora => {
        html += `<tr><th>${hora}</th>`; // Columna con la hora

        dias.forEach(dia => {
            const fechaStr = dia.toISOString().split('T')[0];
            let contenidoCelda = '';

            const esp = especialistasFiltrados[0];  // ← tomar solo 1 especialista por celda

            if (esp) {
                const disponible = esTurnoDisponible(fechaStr, hora, esp.id);
                const turnoExistente = obtenerInfoTurno(fechaStr, hora, esp.id);

                if (disponible) {
                    const titulo = `Libre - Agendar con ${esp.apellido}, ${esp.nombre} (${esp.especialidad})`;

                    contenidoCelda = `
                        <div class="slot-turnero turno-disponible"
                            onclick="mostrarFormularioTurnoDetalle('${fechaStr}', '${hora}', ${esp.id})"
                            title="${titulo}">
                            Libre (${esp.apellido} - ${esp.especialidad.substring(0,3)}) 
                            <i class="fas fa-plus"></i>
                        </div>
                    `;
                } 
                else {
                    const titulo = `Reservado - Paciente: ${turnoExistente.paciente} - ${esp.especialidad}`;

                    contenidoCelda = `
                        <div class="slot-turnero turno-reservado" 
                            title="${titulo}"
                            style="cursor: not-allowed;">
                            Reservado (${esp.especialidad.substring(0,3)})
                            <i class="fas fa-lock"></i>
                        </div>
                    `;
                }
            }

            if (!contenidoCelda) {
                 html += `<td class="celda-vacia"></td>`;
            } else {
                 html += `<td class="celda-turnos">${contenidoCelda}</td>`;
            }
        });
        
        html += '</tr>';
    });

    html += '</tbody>';
    return html;
}

function generarTablaTurnos(especialidadFiltro = 'Todos') {
    const dias = [];
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
        const dia = new Date(hoy);
        dia.setDate(hoy.getDate() + i);
        dias.push(dia);
    }
    
    return `
        <div class="turnero-table-wrapper">
            <table class="tabla-turnero">
                ${generarCabeceraTurnero(dias)}
                ${generarCuerpoTurnero(dias, especialidadFiltro)}
            </table>
        </div>
    `;
}

// Función que se llama desde la grilla para abrir el formulario de asignación
function mostrarFormularioTurnoDetalle(fecha, hora, especialistaId) {
    const contenedor = document.getElementById('contenido');
    const especialista = obtenerEspecialistaPorId(especialistaId);
    const nombreEspecialista = `${especialista.apellido}, ${especialista.nombre} (${especialista.especialidad})`;

    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>Asignar Turno de Salud Mental</h3>
        </div>
        <form id="formTurno" class="form-turno">
            <div class="form-header">Detalle del Turno</div>
            <p><strong>Fecha:</strong> ${fecha} - <strong>Hora:</strong> ${hora}</p>
            <p><strong>Especialista:</strong> ${nombreEspecialista} (Matrícula: ${especialista.matricula})</p>
            <p><strong>Sesión:</strong> ${especialista.especialidad}: Sesión</p>
            
            <input type="hidden" id="turnoFecha" value="${fecha}">
            <input type="hidden" id="turnoHora" value="${hora}">
            <input type="hidden" id="turnoEspecialistaId" value="${especialistaId}">
            <input type="hidden" id="turnoSesionRequerida" value="${especialista.especialidad}: Sesión">

            <div class="form-header">Datos del Nuevo Paciente</div>
            
            <label>Nombre y Apellido:</label>
            <input type="text" id="pacienteNombre" placeholder="Ej: Gómez, Juan" required>
            <label>DNI:</label>
            <input type="number" id="pacienteDni" placeholder="Ej: 30123456" required>
            <label>Celular:</label>
            <input type="tel" id="pacienteCel" placeholder="Ej: 3815555555" required>
            
            <div class="form-header">Documentación Adjunta</div>

            <label for="adjuntoOME">Adjuntar OME / Prescripción (PDF/Imagen):</label>
            <input type="file" id="adjuntoOME" accept="application/pdf,image/*">
            
            <label for="adjuntoPAMI">Adjuntar Carnet PAMI / Obra Social (PDF/Imagen):</label>
            <input type="file" id="adjuntoPAMI" accept="application/pdf,image/*">

            <div class="form-buttons">
                <button type="button" onclick="mostrarListadoTurnero(document.getElementById('contenido'))">Cancelar</button>
                <button type="submit" class="create-button">Reservar Turno</button>
            </div>
        </form>`;

    document.getElementById("formTurno").addEventListener("submit", asignarNuevoTurno);
}

function asignarNuevoTurno(e) {
    e.preventDefault();

    const fecha = document.getElementById('turnoFecha').value;
    const hora = document.getElementById('turnoHora').value;
    const especialistaId = parseInt(document.getElementById('turnoEspecialistaId').value);
    const sesion = document.getElementById('turnoSesionRequerida').value;
    
    const pacienteNombre = document.getElementById('pacienteNombre').value.trim();
    const pacienteDni = document.getElementById('pacienteDni').value.trim();
    const pacienteCel = document.getElementById('pacienteCel').value.trim();
    
    // La existencia del archivo es suficiente para marcarlo como adjunto (simulación)
    const adjuntoOME = document.getElementById('adjuntoOME').files.length > 0;
    const adjuntoPAMI = document.getElementById('adjuntoPAMI').files.length > 0;

    // 1. Validación de Disponibilidad
    if (!esTurnoDisponible(fecha, hora, especialistaId)) {
        alert("Error: El turno ya ha sido reservado. Por favor, seleccione otro horario.");
        return;
    }

    // 2. Creación del nuevo turno
    const nuevoTurno = {
        id: turnos.length > 0 ? Math.max(...turnos.map(t => t.id)) + 1 : 2001,
        paciente: pacienteNombre,
        dni: pacienteDni,
        telefono: pacienteCel,
        fecha: fecha,
        hora: hora,
        especialistaId: especialistaId,
        sesion: sesion,
        adjuntoOME: adjuntoOME,
        adjuntoPAMI: adjuntoPAMI,
        completado: false,
        cancelado: false
    };

    turnos.push(nuevoTurno);
    guardarTurnos();
    
    alert(`Turno reservado con éxito para ${pacienteNombre} el ${fecha} a las ${hora}.`);
    mostrarListadoTurnero(document.getElementById('contenido'));
}


// Función principal del módulo de turnero (con selector de especialidad)
function mostrarListadoTurnero(contenedor) {
    
    // Obtener el filtro actual (si existe) o usar 'Todos'
    const filtroEspecialidad = localStorage.getItem('turnero-filtro-especialidad') || 'Todos';

    contenedor.innerHTML = `
        <div class="top-bar">
            <h3>📅 Turnero de Salud Mental</h3>
            <div class="filter-controls">
                <label for="filtroEspecialidad">Filtrar por Especialidad:</label>
                <select id="filtroEspecialidad" onchange="aplicarFiltroTurnero(this.value)">
                    <option value="Todos" ${filtroEspecialidad === 'Todos' ? 'selected' : ''}>Todos los Especialistas</option>
                    <option value="Psiquiatría" ${filtroEspecialidad === 'Psiquiatría' ? 'selected' : ''}>Psiquiatría</option>
                    <option value="Psicología" ${filtroEspecialidad === 'Psicología' ? 'selected' : ''}>Psicología</option>
                </select>
            </div>
        </div>
        
        <h4>Disponibilidad de Turnos (Próximos 7 Días)</h4>
        ${generarTablaTurnos(filtroEspecialidad)}
    `;
}

function aplicarFiltroTurnero(especialidad) {
    // Guarda el filtro para mantenerlo después de recargar
    localStorage.setItem('turnero-filtro-especialidad', especialidad);
    // Vuelve a cargar el turnero
    mostrarListadoTurnero(document.getElementById('contenido'));
}
// ------------------- FUNCIÓN PRINCIPAL DE NAVEGACIÓN -------------------

function mostrarVentana(event, nombre) {
    document.querySelectorAll('.menu li').forEach(li => li.classList.remove('active'));

    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }

    const contenido = document.getElementById('contenido');

    if (nombre === 'pacientes') {
        mostrarListadoPacientes(contenido); 
    } else if (nombre === 'prestadores') {
        mostrarListadoPrestadores(contenido);
    } else if (nombre === 'obras') {
        mostrarListadoObras(contenido); 
    } else if (nombre === 'equipamiento') {
        mostrarListadoEquipamiento(contenido); // Módulo de Equipamiento
    } else if (nombre === 'admin') {
        mostrarListadoAdmin(contenido); // Módulo de Administradores
    } else if (nombre === 'informes') {
        mostrarListadoInformes(contenido); // Módulo de Informes
    } else if (nombre === 'turnero') { // RUTA DEL TURNERO
        mostrarListadoTurnero(contenido);
    } else if (nombre === 'config') {
        mostrarListadoConfig(contenido); // Módulo de Configuración
    } else {
        contenido.innerHTML = `<h3>${nombre}</h3><p>Contenido en construcción...</p>`;
    }
}

// Cierre del dropdown si el usuario hace clic fuera de él
window.onclick = function(event) {
    if (!event.target.matches('.dropdown-toggle')) {
        const dropdowns = document.getElementsByClassName("dropdown-menu");
        for (let i = 0; i < dropdowns.length; i++) {
            const openDropdown = dropdowns[i];
            if (openDropdown.classList.contains('show')) {
                openDropdown.classList.remove('show');
            }
        }
    }
}

// Carga inicial (Solo ocurre después de que el login haya tenido éxito)
document.addEventListener('DOMContentLoaded', () => {
     loadTheme(); // Cargar la preferencia de tema guardada al inicio
    
     // Llenar el dropdown de roles
     cargarRolesEnLogin(); 
     
     // Inicializar el chat con un mensaje de bienvenida
     setTimeout(() => {
         appendMessage('bot', "¡Hola! Soy el asistente de ARCIS SALUD. Pregúntame sobre el estado de: 'pacientes', 'prestadores', 'turnos', etc.");
     }, 100);


     // Si el dashboard está visible por defecto (o al redirigir), cargar la ventana inicial
     if (document.getElementById('dashboard-screen').style.display === 'flex') {
         mostrarVentana(null, 'pacientes'); 
         document.querySelector('.menu li:first-child').classList.add('active'); 
     }
});

//Cerrar sesion

function cerrarSesion() {
    // Mostrar login
    document.getElementById('dashboard-screen').style.display = 'none';
    document.getElementById('login-screen').style.display = 'flex';

    // Limpiar campos
    document.getElementById('correo').value = "";
    document.getElementById('contraseña').value = "";
    document.getElementById('puestoLogin').value = "";

    // Quitar mensaje del usuario
    const userInfoElement = document.querySelector('.user-info');
    if (userInfoElement) {
        userInfoElement.innerHTML = "";
    }

    // Quitar selección del menú
    document.querySelectorAll('.menu li').forEach(li => li.classList.remove('active'));
}

// AÑADE ESTO EN TU app.js, REEMPLAZANDO TODA LA LÓGICA DEL CHATBOT

// --- LÓGICA DEL MANUAL DE USUARIO ---

function mostrarManual() {
    const modal = document.getElementById('modalManual');
    const body = document.getElementById('manual-body');
    if (!modal || !body) return;
    
    body.innerHTML = generarContenidoManual();
    modal.classList.remove('hidden');
}

function cerrarManual() {
    document.getElementById('modalManual').classList.add('hidden');
}

function generarContenidoManual() {
    // Usamos el color de la variable global de CSS para mantener el tema.
    const colorPrimario = getComputedStyle(document.documentElement).getPropertyValue('--verde-oscuro');

    // Contenido del manual
    return `
        <h2>Guía Rápida del Usuario</h2>
        <p>Este sistema está diseñado para la gestión integral de pacientes, prestadores, equipamiento y control de turnos de salud mental de ARCIS SALUD.</p>

        <h4>1. Acceso y Roles</h4>
        <ul>
            <li><strong>Login:</strong> Utilice las credenciales de prueba (admin@arcis.com / 1234).</li>
            <li><strong>Selector de Área:</strong> El sistema verifica el rol para asignar permisos. Debe seleccionar el puesto correcto (ej., 'Gerencia Prestacional') para acceder.</li>
        </ul>

        <h4>2. Módulo Pacientes</h4>
        <ul>
            <li><strong>Listado:</strong> Muestra la lista completa de pacientes activos.</li>
            <li><strong>Filtrado:</strong> Puede filtrar por Nombre, Apellido o DNI.</li>
            <li><strong>Acciones:</strong> Los botones de cada fila permiten ver detalles, editar información o eliminar el registro.</li>
        </ul>

        <h4>3. Módulo Prestadores</h4>
        <ul>
            <li><strong>Estado:</strong> Muestra si el prestador está 'Habilitado' (activo) o 'Deshabilitado'.</li>
            <li><strong>Vinculación:</strong> El sistema vincula automáticamente a los pacientes con el primer prestador habilitado que ofrece la prestación requerida.</li>
        </ul>

        <h4>4. Módulo Equipamiento (Comodatos y Alertas)</h4>
        <ul>
            <li><strong>Registro:</strong> Permite asignar equipos (sillas, camas, oxígeno) a los pacientes.</li>
            <li><strong>Comodato:</strong> Se registra la vigencia y el familiar responsable del equipo.</li>
            <li><strong>Alerta:</strong> La sección <span style="color:${colorPrimario}; font-weight:bold;">⚙️ Configuración</span> muestra una alerta temprana cuando los comodatos están próximos a vencer.</li>
        </ul>
        
        <h4>5. Módulo Turnero Salud Mental</h4>
        <ul>
            <li><strong>Grilla Día/Hora:</strong> Muestra la disponibilidad de psiquiatras y psicólogos por intervalos de 15 minutos.</li>
            <li><strong>Turnos Reservados:</strong> Los espacios ocupados aparecen en rojo y no se pueden seleccionar.</li>
            <li><strong>Agendar:</strong> Al hacer clic en un espacio 'Libre', se abre el formulario para cargar los datos del nuevo paciente y adjuntar documentación.</li>
        </ul>

        <h4>6. Centro de Configuración</h4>
        <ul>
            <li><strong>Alertas Críticas:</strong> Permite visualizar y gestionar alertas por vencimiento de comodatos, datos de pacientes incompletos o prestadores deshabilitados.</li>
            <li><strong>Umbrales:</strong> Permite configurar la cantidad de días de anticipación para las alertas de vencimiento de comodatos.</li>
        </ul>
    `;
}