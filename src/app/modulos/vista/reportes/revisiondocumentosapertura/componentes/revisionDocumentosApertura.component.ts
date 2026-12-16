import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { DescargarDocsTramiteComponent } from '../../descargardocstramite/componentes/descargarDocsTramite.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { Mantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
    selector: 'app-revision-documentos-apertura',
    templateUrl: 'revisionDocumentosApertura.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, DocsTramitesModule, DescargarDocsTramiteComponent],
})
export class RevisionDocumentosAperturaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacion: LovOperVistaComponent;

    @ViewChild('aperturaAComponent', { static: false })
    public aperturaAComponent: DocsTramitesComponent;

    @ViewChild(DescargarDocsTramiteComponent, { static: false })
    public descargarDocsTramiteComponent: DescargarDocsTramiteComponent;

    ///para la visualizacion de los jasper
    public isPersonaNatural = false;
    public isPersonaJuridico = false;
    public esPersonaNatural = false;

    //Parametrizacion TBPMTAREAPARAM tarea de impresion de documentos
    ctarea: number = 2;
    cdocumentotareaApertura: number = 1;
    nproducto: string = null;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;
    fversionreportes: Date = new Date();
    fversionreportesV2: Date = null;

    // --- Verificación de requisitos ---
    public esModoRevision: boolean = false;
    public verificacionCompletada: boolean = false;
    public verificacionConsultada: boolean = false;
    public enProcesoVerificacion: boolean = false;
    public mostrarDialogoVerificacion: boolean = false;
    public listaRequisitos: any[] = [];
    public seleccionarTodosReq: boolean = false;
    public enProcesoGuardadoReq: boolean = false;
    // Controla si tras guardar se muestra reemisión (generar) o reimpresión (solo lectura)
    public mostrarReemision: boolean = false;
    public mostrarReimpresion: boolean = false;
    public reemision: boolean = true;
    public consultaDocs: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CARTERAVENCIDA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.actualizarModoRevision();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {

    }

    private actualizarModoRevision(): void {
        this.esModoRevision = this.mod === 5 && this.tran === 662;
    }

    public mostrarDocumentosSegunVerificacion(): boolean {
        if (!this.esModoRevision) {
            return true;
        }
        return this.verificacionCompletada === true;
    }

    public mostrarSeccionReemision(): boolean {
        return this.esModoRevision && this.verificacionCompletada && this.mostrarReemision;
    }

    public mostrarSeccionReimpresion(): boolean {
        return this.esModoRevision && this.verificacionCompletada && this.mostrarReimpresion;
    }

    public mostrarBotonAprobacion(): boolean {
        if (!this.esModoRevision) {
            return false;
        }
        if (this.estaVacio(this.registro?.csolicitud)) {
            return false;
        }
        return this.verificacionConsultada === true && this.verificacionCompletada === false;
    }

    public abrirDialogoRequisitos(): void {
        if (this.estaVacio(this.registro?.csolicitud)) {
            this.mostrarMensajeError('SELECCIONE UNA OPERACIÓN VÁLIDA');
            return;
        }
        if (this.listaRequisitos.length === 0) {
            this.consultarRequisitosParaDialogo();
        }
        this.seleccionarTodosReq = this.listaRequisitos.length > 0 ? this.listaRequisitos.every(r => r.seleccionado) : false;
        this.mostrarDialogoVerificacion = true;
    }

    public toggleSeleccionTodosReq(): void {
        for (const req of this.listaRequisitos) {
            req.seleccionado = this.seleccionarTodosReq;
        }
    }

    public actualizarSeleccionTodosReq(): void {
        if (this.listaRequisitos.length === 0) {
            this.seleccionarTodosReq = false;
            return;
        }
        this.seleccionarTodosReq = this.listaRequisitos.every(r => r.seleccionado === true);
    }

    public haySeleccionRequisitos(): boolean {
        return this.listaRequisitos.some(r => r.seleccionado === true);
    }

    private consultarRequisitosParaDialogo(): void {
        this.encerarConsultaCatalogos();
        const filtroReq: any = { activo: 1 };
        const consultaReq = super.crearConsulta('TvisDocumentoRequisito', 'Y', 't.pk', filtroReq, null);
        consultaReq.cantidad = 100;
        this.addConsultaCatalogos('REQUISITOS', consultaReq, null, null, null);
        this.ejecutarConsultaCatalogos({ autoconscatalogo: false, baseurl: environment.ZIMA_TRAMITES_API });
    }

    public guardarVerificacionRequisitos(): void {
        const seleccionados = this.listaRequisitos.filter(r => r.seleccionado === true);
        if (seleccionados.length === 0) {
            this.mostrarMensajeError('SELECCIONE AL MENOS UN REQUISITO');
            return;
        }
        if (this.estaVacio(this.registro?.csolicitud)) {
            this.mostrarMensajeError('SOLICITUD NO DISPONIBLE');
            return;
        }
        if (this.enProcesoGuardadoReq) {
            return;
        }
        this.enProcesoGuardadoReq = true;
        this.lmantenimiento = [];
        const mant = new Mantenimiento();
        mant.inicializar('TvisDocumentoVerificacion', 1);
        const csol = this.registro.csolicitud;
        seleccionados.forEach((req: any, idx: number) => {
            const reg: any = {
                pk: { csolicitud: csol, secuencia: idx + 1 },
                cdocumentorequisito: req.cdocumentorequisito,
                observacion: null,
                esnuevo: true,
                idreg: Math.floor(Math.random() * 1000000) + idx + 1,
                mdatos: {}
            };
            mant.ins.push(reg);
        });
        this.addMantenimientoPorAlias('TVISDOCUMENTOVERIFICACION', mant);
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.esPersonaNatural = false;
        this.actualizarModoRevision();
        if (resp.cod === 'OK') {
            if (!this.estaVacio(resp.SOLICITUD)) {
                this.registro = resp.SOLICITUD;
                this.consultarCatalogos();

                this.nproducto = this.registro.mdatos.nproducto;
                this.consultarDocumentosFlujo();

            }
        }

        if (!this.estaVacio(resp.TVISDOCUMENTOVERIFICACION)) {
            this.verificacionCompletada = resp.TVISDOCUMENTOVERIFICACION.length > 0;
            this.verificacionConsultada = true;
            this.enProcesoVerificacion = false;
            if (this.esModoRevision) {
                if (this.verificacionCompletada) {
                    // Ya pasó por diálogo → solo reimpresión (readOnlyDoc) delegando a docsTramites
                    this.mostrarReimpresion = true;
                    this.mostrarReemision = false;
                    this.consultaDocs = true;
                } else {
                    this.mostrarReimpresion = false;
                    this.mostrarReemision = false;
                    this.consultaDocs = false;
                }
            }
        } else if (this.esModoRevision && !this.estaVacio(this.registro?.csolicitud) && resp.cod === 'OK') {
            // Si estamos en modo revisión y no vino el alias, asumir no verificado pero ya consultado
            // para no bloquear la UI indefinidamente
            this.verificacionCompletada = false;
            this.verificacionConsultada = true;
            this.enProcesoVerificacion = false;
            this.mostrarReimpresion = false;
            this.mostrarReemision = false;
            this.consultaDocs = false;
        }
    }

    // Fin CONSULTA *********************


    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            if (this.enProcesoGuardadoReq) {
                this.enProcesoGuardadoReq = false;
                this.mostrarDialogoVerificacion = false;
                this.verificacionCompletada = true;
                this.verificacionConsultada = true;
                this.seleccionarTodosReq = false;
                // Limpiar selección para evitar reenvío duplicado
                this.listaRequisitos.forEach(r => r.seleccionado = false);
                this.lmantenimiento = [];
                // Tras guardar, habilitar reemisión (como reemisionDocs: reemision=true, consultaDocs=true)
                this.mostrarReemision = true;
                this.mostrarReimpresion = false;
                this.consultaDocs = false;
                setTimeout(() => { this.consultaDocs = true; }, 100);
                this.mostrarMensajeSuccess('VERIFICACIÓN GUARDADA CORRECTAMENTE - DOCUMENTOS EN REEMISIÓN');
            }
        } else {
            if (this.enProcesoGuardadoReq) {
                this.enProcesoGuardadoReq = false;
                this.lmantenimiento = [];
                if (resp.msgusu) {
                    this.mostrarMensajeError(resp.msgusu);
                } else if (resp.msj) {
                    this.mostrarMensajeError(resp.msj);
                }
            }
        }
        // Delegar al manejo genérico si existe registro de mantenimiento
        super.postCommitEntityBean(resp);
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionVista(): void {
        if (this.esModoRevision && this.lovOperacion) {
            this.lovOperacion.mfiltros.cestatus = 'ACT';
            this.lovOperacion.mfiltros.firmadigital = 1;
        }
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.limpiarMensajes();

        this.actualizarModoRevision();
        this.verificacionCompletada = false;
        this.verificacionConsultada = false;
        this.enProcesoVerificacion = this.esModoRevision;
        this.mostrarDialogoVerificacion = false;
        this.seleccionarTodosReq = false;
        this.mostrarReemision = false;
        this.mostrarReimpresion = false;
        this.consultaDocs = false;
        // No limpiar listaRequisitos para reusar catálogo ya cargado
        this.listaRequisitos.forEach(r => r.seleccionado = false);

        this.mcampos.tipopersona = reg.registro.mcampos.tipopersona;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mfiltros.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.cmod = reg.registro.cmod;
        this.mcampos.cp = reg.registro.cp;
        this.mcampos.ctp = reg.registro.ctp;
        this.mcampos.csol = reg.registro.csol;
        this.mcampos.fapertura = reg.registro.faper;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.nmoneda = reg.registro.nmoneda;
        this.mcampos.firmadigital = reg.registro.firmadigital;
        // Gate modo revisión bloqueante: si V2 null también bloquea, estricto > V2 formato DD-MM-YYYY
        if (this.esModoRevision) {
            if (this.estaVacio(this.fversionreportesV2)) {
                this.mostrarMensajeWarn('No se ha configurado la fecha de corte para la revisión (FECHA_REPORTES_APER_CUENTA V2). No es posible continuar. Contacte al administrador.');
                this.reseteoJasper();
                this.verificacionCompletada = false;
                this.verificacionConsultada = false;
                this.mostrarReemision = false;
                this.mostrarReimpresion = false;
                this.consultaDocs = false;
                return;
            }
            const fAper = this.integerToDate(reg.registro.faper);
            if (!this.vefiricarfechaV2(fAper)) {
                const d = this.fversionreportesV2.getDate().toString().padStart(2, '0');
                const m = (this.fversionreportesV2.getMonth() + 1).toString().padStart(2, '0');
                const y = this.fversionreportesV2.getFullYear();
                const fechaFmt = `${d}-${m}-${y}`;
                this.mostrarMensajeWarn(`Este proceso está habilitado únicamente para operaciones con fecha de apertura posterior al ${fechaFmt}.`);
                this.reseteoJasper();
                this.verificacionCompletada = false;
                this.verificacionConsultada = false;
                this.mostrarReemision = false;
                this.mostrarReimpresion = false;
                this.consultaDocs = false;
                return;
            }
        }
        this.reseteoJasper();
        if (reg.registro.csol != null) {
            this.consultaSolicitud(reg.registro.coperacion, reg.registro.csol, this.mfiltros.cpersona);
        } else {
            this.mostrarMensajeInfo("CUENTA MIGRADA");
        }
    }

    consultaSolicitud(coperacion, csolicitud, cpersona) {

        let mfiltrosespSolicitud = {
            't.pk = ': "'" + coperacion + "'"
        };

        this.rqConsulta.CODIGOCONSULTA = 'CONSULTATRAMITE';
        this.rqConsulta.idrelacionado = csolicitud;
        this.rqConsulta.ctarea = this.ctarea;

        const consultaSolicitud = super.crearConsulta('TvisOperacion ', 'N', 't.pk', null, mfiltrosespSolicitud);
        consultaSolicitud.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
        consultaSolicitud.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tipodepersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
        consultaSolicitud.addSubqueryPorSentencia('select p.nombre from TgenTipoProducto p where p.pk.cmodulo = t.cmodulo and p.pk.cproducto = t.cproducto and p.pk.ctipoproducto = t.ctipoproducto', 'nproducto');
        this.addConsultaPorAlias("SOLICITUD", consultaSolicitud);

        // Verificación: TVISDOCUMENTOVERIFICACION por CSOLICITUD
        this.actualizarModoRevision();
        if (this.esModoRevision) {
            const mfiltroVerif: any = { pk_csolicitud: csolicitud };
            const consultaVerif = super.crearConsulta('TvisDocumentoVerificacion', 'Y', 't.pk.csolicitud', mfiltroVerif, null);
            consultaVerif.cantidad = 100;
            this.addConsultaPorAlias('TVISDOCUMENTOVERIFICACION', consultaVerif);
            this.verificacionConsultada = false;
            this.enProcesoVerificacion = true;
        }
        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        const mfiltroFecha = {};
        mfiltroFecha['pk.codigo'] = 'FECHA_REPORTES_APER_CUENTA';
        const consultaParamFecha = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroFecha, null);
        this.addConsultaCatalogos('FECHAREPORTES', consultaParamFecha, null, null);

        this.ejecutarConsultaCatalogos();
    }

    public postQueryCatalogos(resp) {
        if (resp.cod !== 'OK') {
            // Si es consulta de requisitos y falla, no bloquear el flujo principal
            if (!this.estaVacio(resp.REQUISITOS)) {
                this.mostrarMensajeError('ERROR AL CONSULTAR REQUISITOS');
            }
            return;
        }

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
        if (resp.FECHAREPORTES) {
            const fechas = resp.FECHAREPORTES?.texto ? String(resp.FECHAREPORTES.texto).split(',') : [];
            this.fversionreportes = fechas[0] ? new Date(fechas[0].trim()) : new Date();
            this.fversionreportesV2 = fechas[1] ? new Date(fechas[1].trim()) : null;
        }
        // Requisitos para diálogo (puede venir en catálogos iniciales o en carga diferida)
        if (!this.estaVacio(resp.REQUISITOS)) {
            this.listaRequisitos = (resp.REQUISITOS as any[]).map((r: any) => {
                let docReq = r.cdocumentorequisito ?? r.pk_cdocumentorequisito;
                if (docReq == null) {
                    if (typeof r.pk === 'string') {
                        docReq = r.pk;
                    } else if (r.pk && typeof r.pk === 'object') {
                        docReq = r.pk.cdocumentorequisito ?? r.pk.cDocumentorequisito;
                    }
                }
                return {
                    cdocumentorequisito: docReq,
                    nombre: r.nombre ?? r.mdatos?.nombre ?? '',
                    activo: r.activo,
                    seleccionado: false
                };
            });
            this.seleccionarTodosReq = false;
            // Si el diálogo ya está abierto, asegurar estado de cabecera
            this.actualizarSeleccionTodosReq();
        }
        this.validarTipoPersona();
    }

    private validarTipoPersona() {
        if (!this.estaVacio(this.registro?.mdatos?.tipodepersona)) {
            if (this.registro.mdatos.tipodepersona == "N") {
                this.isPersonaNatural = true;
                this.esPersonaNatural = true;
                this.isPersonaJuridico = false;
            }
            if (this.registro.mdatos.tipodepersona == "J") {
                this.isPersonaJuridico = true;
                this.isPersonaNatural = false;
                this.esPersonaNatural = false;
            }
        }
    }

    public reseteoJasper() {
        this.isPersonaNatural = false;
        this.isPersonaJuridico = false;
        this.esPersonaNatural = false;
        this.verificacionCompletada = false;
        this.verificacionConsultada = false;
        this.enProcesoVerificacion = false;
        this.mostrarDialogoVerificacion = false;
        this.seleccionarTodosReq = false;
        this.enProcesoGuardadoReq = false;
        this.mostrarReemision = false;
        this.mostrarReimpresion = false;
        this.consultaDocs = false;
    }

    descargarAperturaAprobacion(event: any) {
        let faperturasolicitud = this.integerToDate(this.mcampos.fapertura);

        this.aperturaAComponent.mcampos.idrelacionado = String(this.registro.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.aperturaAComponent.mcampos.rutas = this.inicializarRutas();

        if (this.registro.mdatos.tipodepersona == 'N') {
            if (this.vefiricarfechaV2(faperturasolicitud)) {
                this.aperturaAComponent.mcampos.nombreReporteJasper = '5/solicitudaperturacuenta_v2.jasper';
                this.aperturaAComponent.mcampos.firmaoculta = true;
            } else if (this.vefiricarfecha(faperturasolicitud)) {
                this.aperturaAComponent.mcampos.nombreReporteJasper = '5/solicitudaperturacuenta.jasper';
                this.aperturaAComponent.mcampos.firmaoculta = true;
            } else {
                this.aperturaAComponent.mcampos.nombreReporteJasper = '5/solicitudaperturacuentahanex2.jasper';
            }

            this.aperturaAComponent.mcampos.nombreArchivo = 'APERTURA_CUENTAS';
            this.aperturaAComponent.mcampos.posx = 400;
            this.aperturaAComponent.mcampos.posy = 600;
            this.aperturaAComponent.mcampos.pagina = 3;

            //Reporte posee un GESTOR OPERATIVO
            this.aperturaAComponent.mcampos.gestorOperativo = true;
            this.aperturaAComponent.mcampos.posxg = 50;
            this.aperturaAComponent.mcampos.posyg = 600;
            this.aperturaAComponent.mcampos.paginag = 3;

            //Enceramos los parametros
            this.aperturaAComponent.mcampos.parametros = {};
            this.aperturaAComponent.mcampos.parametros.csolicitud = this.registro.csolicitud + "|long";
            this.aperturaAComponent.mcampos.parametros.coperacion = this.mcampos.coperacion;
            this.aperturaAComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.aperturaAComponent.mcampos.parametros.cmodulo = this.registro.cmodulo;
            this.aperturaAComponent.mcampos.parametros.cproducto = this.registro.cproducto;
            this.aperturaAComponent.mcampos.parametros.ctipoproducto = this.registro.ctipoproducto;
            this.aperturaAComponent.mcampos.parametros.fapertura = this.registro.fingreso;
            this.aperturaAComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.aperturaAComponent.mcampos.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
            this.aperturaAComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.aperturaAComponent.mcampos.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.aperturaAComponent.mcampos.parametros.nproducto = this.nproducto;
            this.aperturaAComponent.mcampos.parametros.firmaGestorCondicional = true;

            this.aperturaAComponent.ejecutarFirma();
        } else {
            if (this.vefiricarfechaV2(faperturasolicitud)) {
                this.aperturaAComponent.jasperDocs.nombreReporteJasper = '5/solicitudaperturacuentajuridica_v2.jasper';
            } else if (this.vefiricarfecha(faperturasolicitud)) {
                this.aperturaAComponent.jasperDocs.nombreReporteJasper = '5/solicitudaperturacuentajuridica.jasper';
            } else {
                this.aperturaAComponent.jasperDocs.nombreReporteJasper = '5/solicitudaperturactahpjurianx3.jasper';
            }
            this.aperturaAComponent.jasperDocs.nombreArchivo = 'APERTURA_CUENTAS';

            //Enceramos los parametros
            this.aperturaAComponent.jasperDocs.parametros.csolicitud = this.registro.csolicitud + "|long";
            this.aperturaAComponent.jasperDocs.parametros.coperacion = this.mcampos.coperacion;
            this.aperturaAComponent.jasperDocs.parametros.cpersona = this.registro.cpersona + '|long';
            this.aperturaAComponent.jasperDocs.parametros.cmodulo = this.registro.cmodulo;
            this.aperturaAComponent.jasperDocs.parametros.cproducto = this.registro.cproducto;
            this.aperturaAComponent.jasperDocs.parametros.ctipoproducto = this.registro.ctipoproducto;
            this.aperturaAComponent.jasperDocs.parametros.fsituacionfinanciera = this.registro.fsituacionfinanciera;
            this.aperturaAComponent.jasperDocs.parametros.fapertura = this.registro.fingreso;
            this.aperturaAComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.aperturaAComponent.jasperDocs.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
            this.aperturaAComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.aperturaAComponent.jasperDocs.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            //this.aperturaAComponent.jasperDocs.parametros.nproducto = this.nproducto;

            if (event === true) {
                this.aperturaAComponent.jasperDocs.generaReporteCore();
            }
        }
    }

    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.registro.mdatos.identificacion),
            solicitud: String(this.registro.csolicitud),
            coperacion: String(this.mcampos.coperacion),
            cpersona: String(this.registro.cpersona),
        };
    }

    consultarDocumentosFlujo() {
        this.descargarDocsTramiteComponent.mcampos.idrelacionado = this.registro.csolicitud;
        this.descargarDocsTramiteComponent.mcampos.identificacion = this.registro.mdatos.identificacion;
        this.descargarDocsTramiteComponent.consultar();
    }

    vefiricarfecha(fechaapertura: Date): boolean {
        if (!fechaapertura || !this.fversionreportes) return false;
        const f1 = new Date(this.fversionreportes.getFullYear(), this.fversionreportes.getMonth(), this.fversionreportes.getDate());
        const f2 = new Date(fechaapertura.getFullYear(), fechaapertura.getMonth(), fechaapertura.getDate());
        return f2.getTime() > f1.getTime();
    }

    vefiricarfechaV2(fechaapertura: Date): boolean {
        if (!fechaapertura || !this.fversionreportesV2) return false;
        const f1 = new Date(this.fversionreportesV2.getFullYear(), this.fversionreportesV2.getMonth(), this.fversionreportesV2.getDate());
        const f2 = new Date(fechaapertura.getFullYear(), fechaapertura.getMonth(), fechaapertura.getDate());
        return f2.getTime() > f1.getTime();
    }
}
