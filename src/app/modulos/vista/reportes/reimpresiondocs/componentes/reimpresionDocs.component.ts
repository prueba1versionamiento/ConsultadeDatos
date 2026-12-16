import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SolicitudRetiroI } from '../../../../directivo/aprobacionsolretiro/interfaces/solicitud-retiro.interface';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { DescargarDocsTramiteComponent } from '../../descargardocstramite/componentes/descargarDocsTramite.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';

@Component({
    selector: 'app-cartera-por-vencer',
    templateUrl: 'reimpresionDocs.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, JasperModule, DocsTramitesModule, DescargarDocsTramiteComponent],
})
export class ReimpresionDocsComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacion: LovOperVistaComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;


    @ViewChild(JasperComponent, { static: false })
    public fiscal: JasperComponent;

    @ViewChild('aperturaAComponent', { static: false })
    public aperturaAComponent: DocsTramitesComponent;

    @ViewChild('documentContratoComponent', { static: false })
    public documentContratoComponent: DocsTramitesComponent;

    @ViewChild('documentCRSComponent', { static: false })
    public documentCRSComponent: DocsTramitesComponent;

    @ViewChild('documentSoliAdmiComponent', { static: false })
    public documentSoliAdmiComponent: DocsTramitesComponent;

    @ViewChild('tablaAhorroComponente', { static: false })
    public tablaAhorroComponente: DocsTramitesComponent;

    @ViewChild(DescargarDocsTramiteComponent, { static: false })
    public descargarDocsTramiteComponent: DescargarDocsTramiteComponent;

    public lproductos: any[] = [];

    ///para la visualizacion de los jasper
    public isPersonaNatural = false;
    public isPersonaJuridico = false;
    public tieneSolicitud = false;
    public mostrarSolicitudConsejoAdmi = false;
    public mostrarTablaAhorroProgramado = false;
    public mostrarDocumentoCRS = false;
    // public isCuentaCorporativo = false;
    // public isCuentaCooperativo = false;
    // public isCuentaAhorroProgramado = false;
    // public isCuentaBasica = false;
    // public iscontratoCliente = false;
    // public iscontratoVista = false;
    isExistSolicitudRetiro: boolean = false;

    tieneCertificado = false;
    solicitudRetiroSocio!: SolicitudRetiroI;
    public esPersonaNatural = false;

    //Parametrizacion TBPMTAREAPARAM tarea de impresion de documentos
    ctarea: number = 2;
    cdocumentotareaApertura: number = 1;
    cdocumentotareaCRS: number = 2;
    cdocumentotareaTraDat: number = 3;
    cdocumentotareaContrato: number = 4;
    cdocumentotareaSolAdm: number = 12;
    cdocumentotareaTabla: number = 13;
    nproducto: string = null;

    mostrarContrato: boolean = false;

    tvisProductoDocumento: any[] = [];

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;
    fversionreportes: Date = new Date();
    fversionreportesV2: Date = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CARTERAVENCIDA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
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
        if (resp.cod === 'OK') {

            if (!this.estaVacio(resp.CERTIFICADO)) {
                if (resp.CERTIFICADO.length > 0) {
                    let faperturacertificado = resp.CERTIFICADO[0].fapertura;
                    if (!this.estaVacio(resp.SOLICITUD)) {
                        if (resp.SOLICITUD.fapertura >= faperturacertificado) {
                            this.tieneCertificado = true;
                        }
                    }
                }
            }

            if (!this.estaVacio(resp.SOLICITUD)) {
                this.registro = resp.SOLICITUD;
                this.consultarCatalogos();

                this.nproducto = this.registro.mdatos.nproducto;
                this.consultarDocumentosFlujo();

            }
        }

        if ('SOLICITUDRETIRO' in resp) {
            const lsolicitudRetiroSocio: SolicitudRetiroI[] = resp['SOLICITUDRETIRO'];
            this.isExistSolicitudRetiro = lsolicitudRetiroSocio.length > 0;
            if (this.isExistSolicitudRetiro) {
                this.solicitudRetiroSocio = lsolicitudRetiroSocio[0];
            }
        }
    }

    // Fin CONSULTA *********************


    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionVista(): void {
        this.lovOperacion.showDialogPersona();
    }
    s
    /**Retorno de lov de operacion. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.limpiarMensajes();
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

        const mfiltroparametroCertificado = {
            ' t.cpersona =': cpersona,
            ' t.ctipoproducto =': 'tv.pk.ctipoproducto',
            ' t.cproducto =': 'tv.pk.cproducto',
            ' tv.escertaportacion =': 'true'
        };
        const certificado = super.crearConsulta('TvisProducto tv , TvisOperacion ', 'Y', 't.pk', null, mfiltroparametroCertificado);
        this.addConsultaPorAlias('CERTIFICADO', certificado);
        //se refactoriza
        const mfiltroSolRetiro = {
            't.cpersona=': cpersona
        }
        const solicitudretiro = super.crearConsulta('TperSolicitudRetiro', 'Y', 't.pk', null, mfiltroSolRetiro);
        this.addConsultaPorAlias("SOLICITUDRETIRO", solicitudretiro);
        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        let mfiltro = {
            pk_cmodulo: this.registro.cmodulo,
            pk_cproducto: this.registro.cproducto,
            pk_ctipoproducto: this.registro.ctipoproducto
        };

        const consultaSucursal = super.crearConsulta('TvisProductoDocumento', "Y", "t.pk", mfiltro, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos("TVISPRODUCTODOCUMENTO", consultaSucursal, null, null, null);

        const productos = super.crearConsulta('TvisProducto', 'Y', 't.nombre', null, null);
        productos.cantidad = 100;
        this.addConsultaCatalogos('PRODUCTOS', productos, null, null, null);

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
        if (resp.cod !== 'OK') return;

        if (!this.estaVacio(resp.PRODUCTOS)) {
            this.lproductos = resp.PRODUCTOS;
        }
        if (!this.estaVacio(resp.TVISPRODUCTODOCUMENTO)) {
            this.mostrarContrato = true;
            this.tvisProductoDocumento = resp.TVISPRODUCTODOCUMENTO;
        }
        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
        if (resp.FECHAREPORTES) {
            const fechas = resp.FECHAREPORTES?.texto ? String(resp.FECHAREPORTES.texto).split(',') : [];
            this.fversionreportes = fechas[0] ? new Date(fechas[0].trim()) : new Date();
            this.fversionreportesV2 = fechas[1] ? new Date(fechas[1].trim()) : null;
            let faperturasolicitud = this.integerToDate(this.mcampos.fapertura);
            this.mostrarDocumentoCRS = this.vefiricarfecha(faperturasolicitud);
        }
        this.validarMostrarContrato();
    }

    private validarMostrarContrato() {
        const [productocertificadoaportacion] = this.lproductos.filter(o => { return o.escertaportacion && this.registro.ctipoproducto == o.pk.ctipoproducto && this.registro.cproducto == o.pk.cproducto });
        if (!this.estaVacio(productocertificadoaportacion)) {
            this.mostrarSolicitudConsejoAdmi = true;
        }
        const [productoAcumulacion] = this.lproductos.filter(o => { return o.escuentaacumulacion && this.registro.ctipoproducto == o.pk.ctipoproducto && this.registro.cproducto == o.pk.cproducto });
        if (!this.estaVacio(productoAcumulacion)) {
            this.mostrarTablaAhorroProgramado = true;
        }
        if (!this.estaVacio(this.registro.mdatos.tipodepersona)) {
            if (this.registro.mdatos.tipodepersona == "N") {
                this.isPersonaNatural = true;
                this.esPersonaNatural = true;
            }
            if (this.registro.mdatos.tipodepersona == "J") {
                this.isPersonaJuridico = true;
                this.esPersonaNatural = false;
            }

        }

    }

    public reseteoJasper() {
        this.isPersonaNatural = false;
        this.isPersonaJuridico = false;
        this.tieneSolicitud = false;
        this.mostrarSolicitudConsejoAdmi = false;
        this.mostrarTablaAhorroProgramado = false;
        this.tieneCertificado = false;
    }

    descargarReporteCierreCuenta() {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '3/retirosocio_cierrecuenta.jasper';
        this.jasper.nombreArchivo = 'Solicitud_retiro_socio_cuenta_' + this.registro.cpersona;
        this.jasper.parametros.cpersonasolicitud = `${this.registro.cpersona}|long`;
        this.jasper.generaReporteCore();
    }

    descargarReporteRetiroSocio() {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '3/retiro_socion.jasper';
        this.jasper.nombreArchivo = 'Solicitud_retiro_socio_' + this.registro.cpersona;
        //Agregar parametros
        this.jasper.parametros.cpersonasolicitud = `${this.registro.cpersona}|long`;
        this.jasper.generaReporteCore();
    }

    descargarReporteRetiroSocioBenf() {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '3/retiro_socio_beneficiarion.jasper';
        this.jasper.nombreArchivo = 'Solicitud_retiro_socio_beneficiario' + this.registro.cpersona;
        //Agregar parametros
        this.jasper.parametros.cpersonasolicitud = `${this.registro.cpersona}|long`;
        this.jasper.generaReporteCore();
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

    descargarNuevoReporteCRS(event: any): void {

        this.documentCRSComponent.mcampos.idrelacionado = String(this.registro.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.documentCRSComponent.mcampos.rutas = this.inicializarRutas();

        if (this.esPersonaNatural) {
            this.documentCRSComponent.mcampos.nombreReporteJasper = '3/residenciafiscalPersonasNaturalesSoli.jasper';
            this.documentCRSComponent.mcampos.nombreArchivo = 'RESIDENCIA_FISCAL_NATURALES_' + this.registro.cpersona;
            this.documentCRSComponent.mcampos.posx = 400;
            this.documentCRSComponent.mcampos.posy = 150;
            this.documentCRSComponent.mcampos.pagina = 2;

            //Enceramos los parametros
            this.documentCRSComponent.mcampos.parametros = {};
            this.documentCRSComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentCRSComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentCRSComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentCRSComponent.mcampos.parametros.nproducto = this.nproducto;

            this.documentCRSComponent.mcampos.parametros.firmaJuridica = true;
            this.documentCRSComponent.mcampos.parametros.csolicitud = this.registro.csolicitud; // parametro de csolicitud

            //Variable para que firme el jefe de agencia
            this.documentCRSComponent.mcampos.jefeAgencia = true;

            //Se desabilitar firma del asesor
            this.documentCRSComponent.mcampos.asesor = 'false';

            this.documentCRSComponent.ejecutarFirma();

        } else {
            this.documentCRSComponent.jasperDocs.nombreReporteJasper = '3/residenciafiscalSociedades.jasper';
            this.documentCRSComponent.jasperDocs.nombreArchivo = 'RESIDENCIA_FISCAL_SOCIEDADES_' + this.registro.cpersona;

            this.documentCRSComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentCRSComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentCRSComponent.jasperDocs.parametros.cpersona = this.registro.cpersona + '|long';
            //this.documentCRSComponent.jasperDocs.parametros.nproducto = this.nproducto;

            if (event === true) {
                this.documentCRSComponent.jasperDocs.generaReporteCore();
            }
        }

    }

    descargarNuevoContratoPorProducto() {
        var ctipo = '';
        if (this.tieneCertificado)
            if (this.esPersonaNatural)
                ctipo = "NS";
            else
                ctipo = "JS";
        else
            if (this.esPersonaNatural)
                ctipo = "N";
            else
                ctipo = "J";

        const [reporte] = this.tvisProductoDocumento.filter(reg => reg.pk.ctipo == ctipo);

        if (reporte) {
            this.descargarNuevoGenericaContratos(reporte.creporte, reporte.nombrereporte, reporte.posx, reporte.poxy, reporte.pagina, null);
        } else {
            this.mostrarMensajeError('PARAMETRIZACIÓN FALTANTE DEL REPORTE DE TVISPRODUCTODOCUMENTO');
        }

    }

    descargarNuevoGenericaContratos(nombreReporteJasper: string, nombreArchivo: string, x: number, y: number, pagina: number, event: any, esManual: boolean = false): void {

        this.documentContratoComponent.mcampos.idrelacionado = String(this.registro.csolicitud);
        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.documentContratoComponent.mcampos.rutas = this.inicializarRutas();

        if (esManual) {

            this.documentContratoComponent.jasperDocs.nombreReporteJasper = nombreReporteJasper;
            this.documentContratoComponent.jasperDocs.nombreArchivo = nombreArchivo;

            this.documentContratoComponent.jasperDocs.parametros.csolicitud = this.registro.csolicitud + '|long';
            this.documentContratoComponent.jasperDocs.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentContratoComponent.jasperDocs.parametros.coperacion = this.mcampos.coperacion;
            this.documentContratoComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentContratoComponent.jasperDocs.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
            this.documentContratoComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentContratoComponent.jasperDocs.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            //this.documentContratoComponent.jasperDocs.parametros.nproducto = this.nproducto;

            if (event === true) {
                this.documentContratoComponent.jasperDocs.generaReporteCore();
            }


        } else {

            this.documentContratoComponent.mcampos.nombreReporteJasper = nombreReporteJasper;
            this.documentContratoComponent.mcampos.nombreArchivo = nombreArchivo;

            //Enceramos los parametros
            this.documentContratoComponent.mcampos.parametros = {};
            this.documentContratoComponent.mcampos.parametros.csolicitud = this.registro.csolicitud + '|long';
            this.documentContratoComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentContratoComponent.mcampos.parametros.coperacion = this.mcampos.coperacion;
            this.documentContratoComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentContratoComponent.mcampos.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
            this.documentContratoComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentContratoComponent.mcampos.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.documentContratoComponent.mcampos.parametros.nproducto = this.nproducto;

            this.documentContratoComponent.mcampos.posx = x; //400
            this.documentContratoComponent.mcampos.posy = y; //450
            this.documentContratoComponent.mcampos.pagina = pagina; //2

            this.documentContratoComponent.mcampos.parametros.firmaJuridica = true;

            if (nombreReporteJasper === '5/contratoahorrocooperativo.jasper' || nombreReporteJasper === '5/contratoahorrocorporativo.jasper') {
                //Parametro para no ejecutar firma de documento
                this.documentContratoComponent.mcampos.firma = 'false';
            }

            if (nombreReporteJasper === '5/contrato_apertura_cta_ah_clien.jasper' || nombreReporteJasper === '5/contrato_apertura_cta_ah_soc.jasper') {
                //Reporte posee un GESTOR OPERATIVO
                this.documentContratoComponent.mcampos.gestorOperativo = true;
                this.documentContratoComponent.mcampos.posxg = x; //400
                this.documentContratoComponent.mcampos.posyg = 125; //450
                this.documentContratoComponent.mcampos.paginag = pagina; //2
            }

            if (nombreReporteJasper === '5/contrato_apertura_cta_basica.jasper') {
                //Reporte posee un GESTOR OPERATIVO
                this.documentContratoComponent.mcampos.gestorOperativo = true;
                this.documentContratoComponent.mcampos.posxg = 235; //400
                this.documentContratoComponent.mcampos.posyg = 170; //450
                this.documentContratoComponent.mcampos.paginag = pagina; //2
            }

            if (nombreReporteJasper === '5/ahorroprogramadovista.jasper') {
                //Reporte posee un GESTOR OPERATIVO
                this.documentContratoComponent.mcampos.gestorOperativo = true;
                this.documentContratoComponent.mcampos.posxg = x; //400
                this.documentContratoComponent.mcampos.posyg = y; //450
                this.documentContratoComponent.mcampos.paginag = pagina; //2
                //Se desabilitar firma del asesor
                this.documentContratoComponent.mcampos.asesor = 'false';
            }

            this.documentContratoComponent.ejecutarFirma();
        }

    }

    descargarNuevoReporteCertificadoAportacion(event: any): void {

        this.documentSoliAdmiComponent.mcampos.idrelacionado = String(this.registro.csolicitud);
        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.documentSoliAdmiComponent.mcampos.rutas = this.inicializarRutas();

        if (this.esPersonaNatural) {

            this.documentSoliAdmiComponent.mcampos.nombreReporteJasper = '5/solicitudconsejoadministracion.jasper';
            this.documentSoliAdmiComponent.mcampos.nombreArchivo = 'SOLICITUD_CONSEJO_ADMINISTRACION';

            this.documentSoliAdmiComponent.mcampos.parametros = {};
            this.documentSoliAdmiComponent.mcampos.parametros.csolicitud = this.registro.csolicitud + "|long";
            this.documentSoliAdmiComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentSoliAdmiComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentSoliAdmiComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentSoliAdmiComponent.mcampos.parametros.nproducto = this.nproducto;

            //Parametro para no ejecutar firma de documento
            this.documentSoliAdmiComponent.mcampos.firma = 'false';

            this.documentSoliAdmiComponent.ejecutarFirma();
        }
        else {
            this.documentSoliAdmiComponent.jasperDocs.nombreReporteJasper = '5/solicitudconsejojuridico.jasper';
            this.documentSoliAdmiComponent.jasperDocs.nombreArchivo = 'SOLICITUD_CONSEJO_ADMINISTRACION_JURIDICO';
            this.documentSoliAdmiComponent.jasperDocs.parametros.csolicitud = this.registro.csolicitud + "|long";
            this.documentSoliAdmiComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentSoliAdmiComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentSoliAdmiComponent.jasperDocs.parametros.nproducto = this.nproducto;

            if (event === true) {
                this.documentSoliAdmiComponent.jasperDocs.generaReporteCore();
            }
        }
    }

    descargarNuevoTablaAhorroProgramado(event: any): void {

        this.tablaAhorroComponente.mcampos.idrelacionado = String(this.registro.csolicitud);
        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.tablaAhorroComponente.mcampos.rutas = this.inicializarRutas();

        if (this.esPersonaNatural) {
            this.tablaAhorroComponente.mcampos.nombreReporteJasper = '5/tablaprogramado.jasper';
            this.tablaAhorroComponente.mcampos.nombreArchivo = 'TABLA AHORRO PROGRAMADO ' + this.mcampos.coperacion;

            this.tablaAhorroComponente.mcampos.parametros = {};
            this.tablaAhorroComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
            this.tablaAhorroComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.tablaAhorroComponente.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.tablaAhorroComponente.mcampos.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.tablaAhorroComponente.mcampos.parametros.nproducto = this.nproducto;

            this.tablaAhorroComponente.mcampos.parametros.firmaJuridica = true;

            //Parametro para no ejecutar firma de documento
            this.tablaAhorroComponente.mcampos.firma = 'false';

            this.tablaAhorroComponente.ejecutarFirma();

        } else {
            this.tablaAhorroComponente.jasperDocs.nombreReporteJasper = '5/tablaprogramado.jasper';
            this.tablaAhorroComponente.jasperDocs.nombreArchivo = 'TABLA AHORRO PROGRAMADO ' + this.mcampos.coperacion;

            this.tablaAhorroComponente.jasperDocs.parametros.coperacion = this.mcampos.coperacion;
            this.tablaAhorroComponente.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.tablaAhorroComponente.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.tablaAhorroComponente.jasperDocs.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;

            if (event === true) {
                this.tablaAhorroComponente.jasperDocs.generaReporteCore();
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
