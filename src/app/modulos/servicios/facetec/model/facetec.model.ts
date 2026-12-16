export interface LConsultaValidacionResponse {
    cod: string;
    msgusu: string | null;
    LCONSULTAVALIDACION: RegistroConsulta[];
}

export interface MostrarInfoProcesos {
    identificacion: string;
    data: GrupoTransacciones[];
}
export interface GrupoTransacciones {
    pk: string;
    cmodulo: number;
    ctransaccion: number;
    data: RegistroConsulta[];
}
export interface RegistroConsulta {
    origen: string;
    pk: any;
    ctipopeticion: number;
    tramiteexterno: string;
    useragent: string;
    freal: Date;
    ccanal: string | null;
    identificacion: string;
    fejecucion: number;
    matchlevel: number | null;
    ip: string | null;
    tramaenviado: string;
    tramarespuesta: string;
    tiempofacetec: number;
    procesado: boolean;
    ctransaccion: number | null;
    cmodulo: number | null;
    idrelacionadocore: string | null;
    tipopeticion: string | null;
    requestregcivil: RequestRegistroCivil | null;
    responseregcivil: ResponseRegistroCivil | null;
    requestsession: RequestSession | null;
    responsesession: ResponseSession | null;
    requestenrolar: RequestEnrolar | null;
    responseenrolar: ResponseEnrolar | null;
    requestmatch: RequestMatch | null;
    responsematch: ResponseMatch | null;
}

// ####################################### Facetec GENERAR SESSION EN FACETEC ############################
export interface RequestRegistroCivil {
    cedula: string;
    userAgent: string;
    tramiteExterno: string;
    ip: string;
}

export interface ResponseRegistroCivil {
    success: boolean;
}

// ####################################### Facetec GENERAR SESSION EN FACETEC ############################
export interface RequestSession {
    cedula: string;
    userAgent: string;
    tramiteExterno: string;
    ip: string;
}

export interface ResponseSession {
    sessionToken: string;
    success: boolean;
    wasProcessed: boolean;
    callData: CallData;
    additionalSessionData: AdditionalSessionDataToken;
    error: boolean;
    tiempoFacetec: number;
    errorMessage: string | null;
}

export interface AdditionalSessionDataToken {
    additionalDataPartiallyIncomplete: boolean;
}

export interface CallData {
    tid: string;
    path: string;
    date: string;
    epochSecond: number;
    requestMethod: string;
}

// ####################################### Facetec ENROLAR PERSONA CON PRUEBA DE VIDA ############################
export interface RequestEnrolar {
    faceScan: string;
    auditTrailImage: string;
    lowQualityAuditTrailImage: string;
    externalDatabaseRefID: string;
}

export interface ResponseEnrolar {
    tiempoFacetec: number;
    errorMessage: string | null;
    faceScanSecurityChecks: FaceScanSecurityChecks;
    externalDatabaseRefID: string;
    retryScreenEnumInt: number;
    platformTypeEnumInt: number;
    deviceSDKVersion: string;
    scanResultBlob: string;
    isLikelyOnFraudList: boolean;
    isLikelyDuplicate: boolean;
    enrollForSearchAllUserListResult: boolean;
    ageV2GroupEnumInt: number;
    ageEstimateGroupEnumInt: number;
    ageEstimateGroupV2EnumInt: number;
    success: boolean;
    wasProcessed: boolean;
    callData: CallData;
    additionalSessionData: AdditionalSessionData;
    error: boolean;
}

export interface AdditionalSessionData {
    isAdditionalDataPartiallyIncomplete: boolean;
    platform: string;
    appID: string;
    installationID: string;
    deviceModel: string;
    deviceSDKVersion: string;
    sessionID: string;
    userAgent: string;
    ipAddress: string;
}

export interface CallData {
    tid: string;
    path: string;
    date: string;
    epochSecond: number;
    requestMethod: string;
}

export interface FaceScanSecurityChecks {
    replayCheckSucceeded: boolean;
    sessionTokenCheckSucceeded: boolean;
    auditTrailVerificationCheckSucceeded: boolean;
    faceScanLivenessCheckSucceeded: boolean;
}

// ####################################### Facetec MATCH DE PRUEBA DE VIDA CON FOTO DE REGISTRO CIVIL ############################
export interface RequestMatch {
    image: string;
    externalDatabaseRefID: string;
    minMatchLevel: number;
}

export interface ResponseMatch {
    tiempoFacetec: number;
    errorMessage: string | null;
    externalDatabaseRefID: string;
    matchLevel: number;
    imageProcessingStatusEnumInt: number;
    success: boolean;
    wasProcessed: boolean;
    callData: CallData;
    additionalSessionData: AdditionalSessionData;
    error: boolean;
}

