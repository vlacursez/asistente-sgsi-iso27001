// Catálogo semilla del SGSI. Editable sin tocar la lógica de la app.
// Los nombres de controles son descripciones propias en lenguaje claro (ISO/IEC 27001:2022, Anexo A).

export const clausulas = [
  { numero: 4, titulo: "Contexto de la organización" },
  { numero: 5, titulo: "Liderazgo" },
  { numero: 6, titulo: "Planificación" },
  { numero: 7, titulo: "Soporte" },
  { numero: 8, titulo: "Operación" },
  { numero: 9, titulo: "Evaluación del desempeño" },
  { numero: 10, titulo: "Mejora" },
];

// [id, cláusula, requisito, enunciado, ayuda, ejemplo, evidencia, controles sugeridos]
type P = [string, number, string, string, string, string, string, string];
export const preguntas: P[] = [
  ["4.1-a", 4, "4.1", "¿Qué factores internos afectan la seguridad de su información (estructura, cultura, tecnología, recursos)?", "Piense en lo que ocurre dentro de la empresa y puede ayudar o perjudicar la protección de la información.", "Alta rotación de personal; sistemas heredados sin soporte; áreas que comparten contraseñas.", "Análisis FODA o matriz de cuestiones internas", "5.1,5.9"],
  ["4.1-b", 4, "4.1", "¿Qué factores externos la afectan (normativa, mercado, tecnología, amenazas, clima)?", "Use PESTEL: político, económico, social, tecnológico, ambiental y legal.", "Nueva ley de protección de datos; aumento de ransomware en el sector.", "Análisis PESTEL", "5.7,5.31"],
  ["4.2-a", 4, "4.2", "¿Quiénes son sus partes interesadas (clientes, reguladores, proveedores, empleados) y qué esperan en seguridad?", "Una parte interesada es quien puede afectar o verse afectado por su seguridad de la información.", "Clientes exigen cláusulas de confidencialidad; el regulador exige reporte de incidentes.", "Registro de partes interesadas y requisitos", "5.19,5.31"],
  ["4.2-b", 4, "4.2", "¿Qué requisitos legales, regulatorios y contractuales de seguridad le aplican?", "Incluya leyes, contratos con clientes y normas sectoriales.", "Ley de protección de datos personales; contratos con cláusulas de continuidad.", "Matriz de requisitos legales", "5.31,5.34,5.36"],
  ["4.3-a", 4, "4.3", "¿Cuál es el alcance del SGSI? Indique sedes, procesos, sistemas y exclusiones con su justificación.", "Defina qué queda dentro y fuera. Toda exclusión debe justificarse.", "Sede principal y centro de datos; proceso de facturación; se excluye la sede comercial por no tratar datos sensibles.", "Documento de alcance del SGSI", "5.9,7.1"],
  ["4.4-a", 4, "4.4", "¿Qué procesos clave soportan el SGSI y cómo se relacionan entre sí?", "Describa los procesos y sus interacciones; un diagrama sencillo basta.", "Gestión de incidentes, gestión de accesos, gestión de cambios.", "Mapa de procesos del SGSI", "5.37"],
  ["5.1-a", 5, "5.1", "¿Cómo demuestra la alta dirección su compromiso con el SGSI (recursos, objetivos, comunicación)?", "La norma exige evidencia de compromiso, no solo una firma.", "Presupuesto aprobado; la gerencia preside el comité de seguridad.", "Actas de comité, acta de compromiso", "5.4"],
  ["5.2-a", 5, "5.2", "¿Existe una política de seguridad de la información aprobada y comunicada? ¿Qué compromisos incluye?", "Debe incluir objetivos, compromiso de cumplir requisitos y de mejora continua.", "Política aprobada por la gerencia general y publicada en la intranet.", "Política de seguridad de la información", "5.1"],
  ["5.3-a", 5, "5.3", "¿Quién tiene cada rol y responsabilidad de seguridad (responsable del SGSI, propietarios de activos, auditor interno)?", "Asigne un responsable por rol. Alimenta la matriz RACI.", "Oficial de seguridad, líder de TI, propietarios por proceso.", "Matriz RACI de seguridad", "5.2,5.3"],
  ["6.1-a", 6, "6.1.2", "¿Qué metodología usa para evaluar riesgos (escalas, criterios de aceptación)?", "Defina escalas de impacto y probabilidad y el nivel de riesgo aceptable.", "Escala 1 a 5; riesgos Altos y Críticos requieren tratamiento.", "Metodología de gestión de riesgos", "5.9"],
  ["6.2-a", 6, "6.2", "¿Cuáles son sus objetivos de seguridad, con meta, responsable y plazo?", "Deben ser medibles y coherentes con la política.", "Reducir incidentes críticos 30% en 12 meses.", "Plan de objetivos e indicadores", "5.4"],
  ["7.1-a", 7, "7.2", "¿Cómo asegura la competencia y la formación del personal con funciones de seguridad?", "Mantenga registros de formación y concienciación.", "Plan anual de capacitación y campañas de phishing simulado.", "Registros de capacitación", "6.3"],
  ["7.5-a", 7, "7.5", "¿Cómo controla la información documentada (versiones, aprobación, acceso)?", "Defina quién crea, revisa, aprueba y publica cada documento.", "Repositorio con control de versiones y lista maestra de documentos.", "Procedimiento de control documental", "5.37,5.33"],
  ["8.1-a", 8, "8.1", "¿Cómo planifica y controla la operación del SGSI y los procesos subcontratados?", "Incluya cambios planificados y proveedores que afectan el SGSI.", "Procedimientos operativos y revisión anual de proveedores críticos.", "Registros operativos, evaluaciones de proveedores", "5.19,5.22,8.32"],
  ["9.1-a", 9, "9.1", "¿Qué mide del SGSI, con qué frecuencia y quién analiza los resultados?", "Defina indicadores, método y periodicidad.", "Incidentes por mes, controles implementados, tiempo de parcheo.", "Tablero de indicadores", "5.35,8.16"],
  ["9.2-a", 9, "9.2", "¿Tiene un programa de auditoría interna? ¿Con qué criterios y frecuencia?", "El auditor debe ser imparcial respecto de lo que audita.", "Auditoría interna anual cubriendo todas las cláusulas.", "Programa e informes de auditoría", "5.35,5.36"],
  ["9.3-a", 9, "9.3", "¿Con qué frecuencia la dirección revisa el SGSI y qué decisiones toma?", "Registre entradas, salidas y acuerdos de cada revisión.", "Revisión semestral con actas y acciones.", "Actas de revisión por la dirección", "5.4"],
  ["10.1-a", 10, "10.2", "¿Cómo gestiona las no conformidades y acciones correctivas (causa raíz, verificación de eficacia)?", "Cada no conformidad necesita causa raíz, acción y verificación.", "Registro de hallazgos con seguimiento mensual.", "Registro de no conformidades y acciones", "5.27,5.36"],
];

const nombres: Record<string, string> = {
  "5.1":"Políticas de seguridad de la información","5.2":"Roles y responsabilidades de seguridad","5.3":"Segregación de funciones","5.4":"Responsabilidades de la dirección","5.5":"Contacto con autoridades","5.6":"Contacto con grupos de interés especial","5.7":"Inteligencia de amenazas","5.8":"Seguridad en la gestión de proyectos","5.9":"Inventario de información y otros activos asociados","5.10":"Uso aceptable de la información y los activos","5.11":"Devolución de activos","5.12":"Clasificación de la información","5.13":"Etiquetado de la información","5.14":"Transferencia de información","5.15":"Control de acceso","5.16":"Gestión de identidades","5.17":"Información de autenticación","5.18":"Derechos de acceso","5.19":"Seguridad en las relaciones con proveedores","5.20":"Seguridad en los acuerdos con proveedores","5.21":"Gestión de la seguridad en la cadena de suministro TIC","5.22":"Seguimiento y gestión de cambios de servicios de proveedores","5.23":"Seguridad en el uso de servicios en la nube","5.24":"Planificación y preparación de la gestión de incidentes","5.25":"Evaluación y decisión sobre eventos de seguridad","5.26":"Respuesta a incidentes de seguridad","5.27":"Aprendizaje de los incidentes de seguridad","5.28":"Recopilación de evidencias","5.29":"Seguridad durante una interrupción","5.30":"Preparación de las TIC para la continuidad del negocio","5.31":"Requisitos legales, regulatorios y contractuales","5.32":"Derechos de propiedad intelectual","5.33":"Protección de registros","5.34":"Privacidad y protección de datos personales","5.35":"Revisión independiente de la seguridad de la información","5.36":"Cumplimiento de políticas, reglas y normas","5.37":"Procedimientos operativos documentados",
  "6.1":"Selección de personal","6.2":"Términos y condiciones de empleo","6.3":"Concienciación, educación y formación","6.4":"Proceso disciplinario","6.5":"Responsabilidades tras el cese o cambio de empleo","6.6":"Acuerdos de confidencialidad","6.7":"Trabajo remoto","6.8":"Reporte de eventos de seguridad",
  "7.1":"Perímetros de seguridad física","7.2":"Entrada física","7.3":"Seguridad de oficinas, salas e instalaciones","7.4":"Monitoreo de seguridad física","7.5":"Protección contra amenazas físicas y ambientales","7.6":"Trabajo en áreas seguras","7.7":"Escritorio y pantalla limpios","7.8":"Ubicación y protección de equipos","7.9":"Seguridad de activos fuera de las instalaciones","7.10":"Medios de almacenamiento","7.11":"Servicios de suministro","7.12":"Seguridad del cableado","7.13":"Mantenimiento de equipos","7.14":"Eliminación o reutilización segura de equipos",
  "8.1":"Dispositivos de usuario final","8.2":"Derechos de acceso privilegiado","8.3":"Restricción de acceso a la información","8.4":"Acceso al código fuente","8.5":"Autenticación segura","8.6":"Gestión de la capacidad","8.7":"Protección contra malware","8.8":"Gestión de vulnerabilidades técnicas","8.9":"Gestión de la configuración","8.10":"Eliminación de información","8.11":"Enmascaramiento de datos","8.12":"Prevención de fuga de datos","8.13":"Respaldo de la información","8.14":"Redundancia de instalaciones de procesamiento","8.15":"Registro de eventos","8.16":"Actividades de monitoreo","8.17":"Sincronización de relojes","8.18":"Uso de programas utilitarios privilegiados","8.19":"Instalación de software en sistemas operativos","8.20":"Seguridad de redes","8.21":"Seguridad de los servicios de red","8.22":"Segregación de redes","8.23":"Filtrado web","8.24":"Uso de criptografía","8.25":"Ciclo de vida de desarrollo seguro","8.26":"Requisitos de seguridad de aplicaciones","8.27":"Arquitectura y principios de ingeniería segura","8.28":"Codificación segura","8.29":"Pruebas de seguridad en desarrollo y aceptación","8.30":"Desarrollo subcontratado","8.31":"Separación de entornos de desarrollo, prueba y producción","8.32":"Gestión de cambios","8.33":"Información de prueba","8.34":"Protección de sistemas durante pruebas de auditoría",
};
const temas: Record<string, string> = { "5": "Organizacionales", "6": "Personas", "7": "Físicos", "8": "Tecnológicos" };
export const controles = Object.entries(nombres).map(([codigo, nombre]) => ({
  codigo: "A." + codigo, tema: temas[codigo.split(".")[0]], nombre,
}));

export const amenazas = [
  { id: "fuga", nombre: "Fuga de información", reglas: [
    ["A.5.12", "Si no se clasifica la información, nadie sabe qué proteger con más rigor."],
    ["A.5.14", "La información sale por correo, nube o medios externos sin reglas de transferencia."],
    ["A.8.12", "Detecta y bloquea la salida no autorizada de datos sensibles."],
    ["A.8.24", "Cifrar reduce el impacto si los datos se filtran."],
    ["A.6.6", "Los acuerdos de confidencialidad obligan a empleados y terceros."]] },
  { id: "acceso", nombre: "Acceso no autorizado", reglas: [
    ["A.5.15", "Define quién puede acceder a qué, con base en necesidad del negocio."],
    ["A.5.18", "Permisos mal asignados o sin revisar abren la puerta a accesos indebidos."],
    ["A.8.2", "Las cuentas privilegiadas son el objetivo principal de un atacante."],
    ["A.8.5", "La autenticación robusta (por ejemplo, doble factor) dificulta el acceso con credenciales robadas."],
    ["A.7.2", "El acceso físico a áreas seguras también es acceso no autorizado."]] },
  { id: "caida", nombre: "Caída de servicio", reglas: [
    ["A.8.6", "Sin gestión de capacidad, la saturación provoca caídas."],
    ["A.8.14", "La redundancia mantiene el servicio si un componente falla."],
    ["A.5.30", "Prepara las TIC para recuperarse según los objetivos de continuidad."],
    ["A.5.29", "Mantiene la seguridad mientras se opera en contingencia."],
    ["A.8.13", "Los respaldos permiten restaurar el servicio."]] },
  { id: "suplantacion", nombre: "Suplantación de identidad", reglas: [
    ["A.5.16", "Gestionar el ciclo de vida de identidades evita cuentas huérfanas o falsas."],
    ["A.5.17", "Las contraseñas y credenciales mal gestionadas facilitan la suplantación."],
    ["A.8.5", "El doble factor reduce el riesgo de que alguien use credenciales ajenas."],
    ["A.6.3", "El personal capacitado reconoce intentos de phishing e ingeniería social."]] },
  { id: "proveedores", nombre: "Vulnerabilidad en proveedores", reglas: [
    ["A.5.19", "Evalúa el riesgo antes de depender de un proveedor."],
    ["A.5.20", "Los acuerdos formalizan los requisitos de seguridad exigidos al proveedor."],
    ["A.5.21", "Extiende el control a la cadena de suministro TIC."],
    ["A.5.22", "Revisa periódicamente que el proveedor siga cumpliendo."]] },
  { id: "respaldos", nombre: "Respaldos fallidos", reglas: [
    ["A.8.13", "Define qué se respalda, con qué frecuencia y cada cuánto se prueba la restauración."],
    ["A.5.30", "Un respaldo sin plan de recuperación no garantiza continuidad."],
    ["A.5.37", "Procedimientos documentados evitan omisiones en las copias."]] },
  { id: "malware", nombre: "Malware y ransomware", reglas: [
    ["A.8.7", "Detecta y bloquea código malicioso en equipos y servidores."],
    ["A.8.8", "Corregir vulnerabilidades cierra las vías de infección más comunes."],
    ["A.8.19", "Controlar la instalación de software evita programas no autorizados."],
    ["A.8.13", "Respaldos aislados permiten recuperarse sin pagar rescate."],
    ["A.6.3", "El personal es la primera barrera frente al correo malicioso."]] },
  { id: "tecnica", nombre: "Vulnerabilidades técnicas sin corregir", reglas: [
    ["A.8.8", "Identifica y corrige vulnerabilidades en plazos definidos."],
    ["A.8.9", "Configuraciones base seguras reducen la superficie de ataque."],
    ["A.8.29", "Las pruebas de seguridad detectan fallos antes de pasar a producción."]] },
  { id: "fisica", nombre: "Daño o acceso físico a instalaciones", reglas: [
    ["A.7.1", "Define perímetros que protegen las áreas con información crítica."],
    ["A.7.2", "Controla quién entra a las instalaciones."],
    ["A.7.5", "Protege frente a incendio, inundación y otras amenazas ambientales."],
    ["A.7.11", "Los servicios de suministro (energía, climatización) sostienen la operación."]] },
  { id: "personal", nombre: "Error humano o mal uso por personal interno", reglas: [
    ["A.6.1", "Verificar antecedentes antes de contratar reduce riesgos internos."],
    ["A.6.3", "La capacitación reduce errores por desconocimiento."],
    ["A.6.4", "Un proceso disciplinario formal disuade el mal uso intencional."],
    ["A.6.5", "Al salir o cambiar de cargo, se retiran accesos y se recuerdan obligaciones."]] },
  { id: "legal", nombre: "Incumplimiento legal o contractual", reglas: [
    ["A.5.31", "Identifica las leyes y contratos aplicables."],
    ["A.5.34", "Protege los datos personales según la normativa."],
    ["A.5.36", "Verifica que se cumplan las políticas y normas internas."],
    ["A.5.32", "Evita infracciones de propiedad intelectual (licencias de software)."]] },
];
