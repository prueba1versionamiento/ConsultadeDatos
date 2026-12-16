import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { CuestionarioSegDesgravamenTarjetaComponent } from '@cima/modulos/tarjetacredito/mantenimiento/preguntassegurodesgravamen/componentes/cuestionarioSegDesgravamenTarjeta.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { CuestionarioSegDesgravamentModule } from '../../../mantenimiento/preguntassegurodesgravamen/cuestionarioSegDesgravamenTarjeta.module';


@Component({
    selector: 'app-reporte-solicitud',
    templateUrl: 'reportesolicitud.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovPersonasComponent, DocsTramitesModule, CuestionarioSegDesgravamentModule],
})
export class ReporteSolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('solicitud', { static: false })
    public jaspersolicitud: JasperComponent;

    @ViewChild('habiente', { static: false })
    public jasperhabiente: JasperComponent;

    @ViewChild('contratotarjeta', { static: false })
    public jaspercontratotarjeta: JasperComponent;

    @ViewChild('comprobanteentrega', { static: false })
    public jaspercomprobanteentrega: JasperComponent;

    @ViewChild('copiacontratotarjeta', { static: false })
    public jaspercopiacontratotarjeta: JasperComponent;

    @ViewChild('solicitudtarjeta', { static: false })
    public jaspersolicitudtarjeta: JasperComponent;

    @ViewChild('segurodesgravamen', { static: false })
    public jaspersegurodesgravamen: JasperComponent;

    @ViewChild('tarifario', { static: false })
    public jasperTarifario: JasperComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    //Parametrizaciones tarjeta de credito ViewChild
    @ViewChild('solicitudesReporte', { static: false })
    public solicitudesReporte: DocsTramitesComponent;

    @ViewChild('habienteReporte', { static: false })
    public habienteReporte: DocsTramitesComponent;

    @ViewChild('solicitudTarjetaReporte', { static: false })
    public solicitudTarjetaReporte: DocsTramitesComponent;

    @ViewChild('seguroReporte', { static: false })
    public seguroReporte: DocsTramitesComponent;

    @ViewChild('contratoReporte', { static: false })
    public contratoReporte: DocsTramitesComponent;

    @ViewChild('contratoCopiaReporte', { static: false })
    public contratoCopiaReporte: DocsTramitesComponent;

    @ViewChild('comprobanteReporte', { static: false })
    public comprobanteReporte: DocsTramitesComponent;

    @ViewChild('tarifarioReporte', { static: false })
    public tarifarioReporte: DocsTramitesComponent;

    @ViewChild(CuestionarioSegDesgravamenTarjetaComponent, { static: false })
    cuestionarioSegDesComponent: CuestionarioSegDesgravamenTarjetaComponent;

    public lsolicitudes: any[] = [];

    public activarImpresion: boolean = false; // permite activar o desactivar los componentes impresiones.
    private cestatus: string = "ESO" // Condicion para validar si la tarjeta fue entregada

    //Parametrizaciones tarjeta de credito
    cdocumentoSolicitudes: number = 1;
    cdocumentoHabiente: number = 2;
    cdocumentoSolicitudTarjeta: number = 3;
    cdocumentoSeguro: number = 4;
    cdocumentoContratoOriginal: number = 5;
    cdocumentoContratoCopia: number = 6;
    cdocumentoComprobante: number = 7;
    cdocumentoTarifario: number = 8;


    estarjeta: boolean = true;
    nproducto: string = null;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    fversionreportes: Date = new Date();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REPORTESOLICITUD', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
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
        this.lconsulta = []
        this.rqConsulta.cpersona = this.mcampos.cpersona;
        this.rqConsulta.cestatus = 'APR';
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTASOLITARJETACREDITO';
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    // Fin CONSULTA *********************

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        const mfiltrosCuestionarioseg: any = {
            activo: true,
        };
        const consultaCuestionarioseg = super.crearConsulta('TtcrPreguntaSeguroDesgravamen', 'Y', 't.orden', mfiltrosCuestionarioseg, {});
        consultaCuestionarioseg.cantidad = 10;
        this.addConsultaCatalogos('CUESTIONARIOSEGDESGRA', consultaCuestionarioseg, null, null);

        const mfiltroFecha = {};
        mfiltroFecha['pk.codigo'] = 'FECHA_REPORTES_SEGDES';
        const consultaParamFecha = super.crearConsulta('TtcrParametros', 'N', 't.pk', mfiltroFecha, null);
        this.addConsultaCatalogos('FECHAREPORTES', consultaParamFecha, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {

        this.cuestionarioSegDesComponent.postQueryCatalogos(resp);

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }

        if (resp.FECHAREPORTES) {
            this.fversionreportes = new Date(resp.FECHAREPORTES?.texto);
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.activarImpresion = false;
        super.postQueryEntityBean(resp);
        if (resp.cod !== 'OK') {
            return;
        }

        if (resp.TTCRSOLICITUD.length === 0) {
            this.mostrarMensajeError('LA PERSONA NO TIENEN SOLICITUDES DE TARJETAS DE CRÉDITO APROBADAS');
            return;
        }
        this.lsolicitudes = resp.TTCRSOLICITUD;
        this.mcampos.csolicitud = resp.TTCRSOLICITUD[0].csolicitud;
        this.mcampos.segurodesgravamen = resp.TTCRSOLICITUD[0].segurodesgravamen;
        this.nproducto = resp.TTCRSOLICITUD[0].nproducto;
        this.mcampos.coperacion = resp.TTCRSOLICITUD[0].coperacion;
        this.mcampos.fentregasocio = resp.TTCRSOLICITUD[0].fentregasocio;
        this.mcampos.firmadigital = resp.TTCRSOLICITUD[0].firmadigital;
        //DATOS DE VENTANILLA EXTENSION
        this.mcampos.cventanillaext = resp.TTCRSOLICITUD[0].cventanillaext;

        //valida si fue entragada la tarjeta
        if (resp.TTCRSOLICITUD[0].cestatus === this.cestatus) {
            this.activarImpresion = true;
        } else {
            this.mostrarMensajeError("LA TARJETA DE CRÉDITO AÚN NO HA SIDO ENTREGADA.")
        }

        this.cuestionarioSegDesComponent.coperacion = resp.TTCRSOLICITUD[0].coperacion;
        this.cuestionarioSegDesComponent.mcampos.cpersonaprincipal = this.mcampos.cpersona;
        this.cuestionarioSegDesComponent.mcampos.npersona = this.mcampos.npersona;
        this.cuestionarioSegDesComponent.consultar();
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            delete this.mcampos.csolicitud;
            this.mcampos.firmadigital = null;
            this.mcampos.cventanillaext = null;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.consultar();
        }

    }

    public descargarReporteSolicitud(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }
        this.jaspersolicitud.nombreReporteJasper = '37/solicitudtarjetaadicional.jasper';
        this.jaspersolicitud.nombreArchivo = 'SOLICITUD_TARJETA_ADICIONAL' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jaspersolicitud.parametros.csolicitud = this.mcampos.csolicitud;
        this.jaspersolicitud.parametros.cpersona = this.mcampos.cpersona;

        this.jaspersolicitud.generaReporteCore();
    }

    public descargarReporteSolicitudTarjeta(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }
        this.jaspersolicitudtarjeta.nombreReporteJasper = '37/solicitudtarjetacredito.jasper';
        this.jaspersolicitudtarjeta.nombreArchivo = 'SOLICITUD_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jaspersolicitudtarjeta.parametros.csolicitud = this.mcampos.csolicitud;
        this.jaspersolicitudtarjeta.parametros.cpersona = this.mcampos.cpersona + "|long";

        this.jaspersolicitudtarjeta.generaReporteCore();
    }

    public descargarReporteTarjetaHabiente(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.jasperhabiente.nombreReporteJasper = '37/solicitudtarjetahabiente.jasper';
        this.jasperhabiente.nombreArchivo = 'SOLICITUD_TARJETAHABIENTE_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jasperhabiente.parametros.csolicitud = this.mcampos.csolicitud;
        this.jasperhabiente.parametros.cpersona = this.mcampos.cpersona + '|long';

        this.jasperhabiente.generaReporteCore();
    }

    public descargarReporteSeguroDesgravamen(): void {

        //if (this.estaVacio(this.mcampos.csolicitud)) {
        //  return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        //}
        this.jaspersegurodesgravamen.nombreReporteJasper = '37/solicitudsegurodesgravamen.jasper';
        this.jaspersegurodesgravamen.nombreArchivo = 'SOLICITUD_SEGURODESGRAVAMEN';

        // Agregar parametros
        //this.jaspersegurodesgravamen.parametros.csolicitud = this.mcampos.csolicitud;
        this.jaspersegurodesgravamen.parametros.cpersona = this.mcampos.cpersona + '|long';

        this.jaspersegurodesgravamen.generaReporteCore();
    }

    public descargarReporteContrato(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.jaspercontratotarjeta.nombreReporteJasper = '37/contratoemisiontarjeta.jasper';
        this.jaspercontratotarjeta.nombreArchivo = 'CONTRATO_EMISION_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jaspercontratotarjeta.parametros.csolicitud = this.mcampos.csolicitud;
        this.jaspercontratotarjeta.parametros.cpersona = this.mcampos.cpersona;

        this.jaspercontratotarjeta.generaReporteCore();
    }

    public descargarReporteComprobanteEntrega(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.jaspercomprobanteentrega.nombreReporteJasper = '37/comp_entrega_tarjeta.jasper';
        this.jaspercomprobanteentrega.nombreArchivo = '_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jaspercomprobanteentrega.parametros.csolicitud = this.mcampos.csolicitud;
        this.jaspercomprobanteentrega.parametros.cpersona = this.mcampos.cpersona;

        this.jaspercomprobanteentrega.generaReporteCore();
    }

    public descargarReporteCopiaContrato(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.jaspercopiacontratotarjeta.nombreReporteJasper = '37/copiacontratoemisiontarjeta.jasper';
        this.jaspercopiacontratotarjeta.nombreArchivo = 'COPIA_CONTRATO_EMISION_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jaspercopiacontratotarjeta.parametros.csolicitud = this.mcampos.csolicitud;
        this.jaspercopiacontratotarjeta.parametros.cpersona = this.mcampos.cpersona;

        this.jaspercopiacontratotarjeta.generaReporteCore();
    }

    public descargarReporteTarifario(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.jasperTarifario.nombreReporteJasper = '37/tarifario.jasper';
        this.jasperTarifario.nombreArchivo = '_TARIFARIO_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jasperTarifario.parametros.cpersona = this.mcampos.cpersona + '|long';

        this.jasperTarifario.generaReporteCore();
    }


    //Nuevos metodos para imprimir reportes de tarjeta de credito
    descargarNuevoReporteSolicitud(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.solicitudesReporte.mcampos.csolicitud = String(this.mcampos.csolicitud);
        this.solicitudesReporte.mcampos.idrelacionado = String(this.mcampos.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.solicitudesReporte.mcampos.rutas = this.inicializarRutas();

        this.solicitudesReporte.mcampos.nombreReporteJasper = '37/solicitudtarjetaadicional.jasper';
        this.solicitudesReporte.mcampos.nombreArchivo = 'SOLICITUD_TARJETA_ADICIONAL' + this.mcampos.csolicitud;

        //Encerar parametros
        this.solicitudesReporte.mcampos.parametros = {};
        this.solicitudesReporte.mcampos.parametros.csolicitud = this.mcampos.csolicitud;
        this.solicitudesReporte.mcampos.parametros.cpersona = this.mcampos.cpersona;
        this.solicitudesReporte.mcampos.parametros.nproducto = this.nproducto;
        this.solicitudesReporte.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Parametro para que vaya por el proceso TBPMTARJETADOCUMENTO
        this.solicitudesReporte.mcampos.firmaTarjeta = true;

        //Parametro para no ejecutar firma de documento
        this.solicitudesReporte.mcampos.firma = 'false';

        this.solicitudesReporte.ejecutarFirma();
    }

    descargarNuevoReporteTarjetaHabiente() {
        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.habienteReporte.mcampos.csolicitud = String(this.mcampos.csolicitud);
        this.habienteReporte.mcampos.idrelacionado = String(this.mcampos.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.habienteReporte.mcampos.rutas = this.inicializarRutas();

        this.habienteReporte.mcampos.nombreReporteJasper = '37/solicitudtarjetahabiente.jasper';
        this.habienteReporte.mcampos.nombreArchivo = 'SOLICITUD_TARJETAHABIENTE_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.habienteReporte.mcampos.parametros = {};
        this.habienteReporte.mcampos.parametros.csolicitud = this.mcampos.csolicitud;
        this.habienteReporte.mcampos.parametros.cpersona = this.mcampos.cpersona + '|long';
        this.habienteReporte.mcampos.parametros.nproducto = this.nproducto;
        this.habienteReporte.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        this.habienteReporte.mcampos.cventanillaext = this.mcampos.cventanillaext;

        //Parametro para que vaya por el proceso TBPMTARJETADOCUMENTO
        this.habienteReporte.mcampos.firmaTarjeta = true;

        //Variable para que firme el jefe de agencia
        this.habienteReporte.mcampos.jefeAgencia = true;

        //Se desabilitar firma del asesor
        this.habienteReporte.mcampos.asesor = 'false';

        //Puntos para la firma del documento
        this.habienteReporte.mcampos.posx = 110;
        this.habienteReporte.mcampos.posy = 130;
        this.habienteReporte.mcampos.pagina = 1;

        this.habienteReporte.ejecutarFirma();
    }

    descargarNuevoReporteSolicitudTarjeta(): void {


        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.solicitudTarjetaReporte.mcampos.csolicitud = String(this.mcampos.csolicitud);
        this.solicitudTarjetaReporte.mcampos.idrelacionado = String(this.mcampos.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.solicitudTarjetaReporte.mcampos.rutas = this.inicializarRutas();

        this.solicitudTarjetaReporte.mcampos.nombreReporteJasper = '37/solicitudtarjetacredito.jasper';
        this.solicitudTarjetaReporte.mcampos.nombreArchivo = 'SOLICITUD_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.solicitudTarjetaReporte.mcampos.parametros = {};
        this.solicitudTarjetaReporte.mcampos.parametros.csolicitud = this.mcampos.csolicitud;
        this.solicitudTarjetaReporte.mcampos.parametros.cpersona = this.mcampos.cpersona + "|long";
        this.solicitudTarjetaReporte.mcampos.parametros.nproducto = this.nproducto;
        this.solicitudTarjetaReporte.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        this.solicitudTarjetaReporte.mcampos.firmaoculta = true;

        //Parametro para que vaya por el proceso TBPMTARJETADOCUMENTO
        this.solicitudTarjetaReporte.mcampos.firmaTarjeta = true;

        this.solicitudTarjetaReporte.ejecutarFirma();
    }

    descargarNuevoReporteSeguroDesgravamen(nuevoreporte: boolean): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.seguroReporte.mcampos.csolicitud = String(this.mcampos.csolicitud);
        this.seguroReporte.mcampos.idrelacionado = String(this.mcampos.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.seguroReporte.mcampos.rutas = this.inicializarRutas();

        if (nuevoreporte) {
            this.seguroReporte.mcampos.nombreReporteJasper = '37/segurodesgravamen.jasper';
        } else {
            this.seguroReporte.mcampos.nombreReporteJasper = '37/solicitudsegurodesgravamen.jasper';
        }

        this.seguroReporte.mcampos.nombreArchivo = 'SOLICITUD_SEGURODESGRAVAMEN';

        // Agregar parametros
        //this.jaspersegurodesgravamen.parametros.csolicitud = this.mcampos.csolicitud;
        this.seguroReporte.mcampos.parametros = {};

        if (nuevoreporte) {
            this.seguroReporte.mcampos.parametros.coperacion = this.mcampos.coperacion;
        }

        this.seguroReporte.mcampos.parametros.cpersona = this.mcampos.cpersona + '|long';
        this.seguroReporte.mcampos.parametros.nproducto = this.nproducto;
        this.seguroReporte.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Parametro para que vaya por el proceso TBPMTARJETADOCUMENTO
        this.seguroReporte.mcampos.firmaTarjeta = true;

        //Parametro para no ejecutar firma de documento
        this.seguroReporte.mcampos.firma = 'false';

        this.seguroReporte.ejecutarFirma();
    }

    descargarNuevoReporteContrato(event: any): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.contratoReporte.mcampos.csolicitud = String(this.mcampos.csolicitud);
        this.contratoReporte.mcampos.idrelacionado = String(this.mcampos.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.contratoReporte.mcampos.rutas = this.inicializarRutas();

        this.contratoReporte.jasperDocs.nombreReporteJasper = '37/contratoemisiontarjeta.jasper';
        this.contratoReporte.jasperDocs.nombreArchivo = 'CONTRATO_EMISION_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.contratoReporte.jasperDocs.parametros.csolicitud = this.mcampos.csolicitud;
        this.contratoReporte.jasperDocs.parametros.cpersona = this.mcampos.cpersona;

        //Parametro para que vaya por el proceso TBPMTARJETADOCUMENTO
        this.contratoReporte.mcampos.firmaTarjeta = true;

        if (event === true) {
            this.contratoReporte.jasperDocs.generaReporteCore();
        }
    }

    descargarNuevoReporteCopiaContrato(event: any): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.contratoCopiaReporte.mcampos.csolicitud = String(this.mcampos.csolicitud);
        this.contratoCopiaReporte.mcampos.idrelacionado = String(this.mcampos.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.contratoCopiaReporte.mcampos.rutas = this.inicializarRutas();

        this.contratoCopiaReporte.jasperDocs.nombreReporteJasper = '37/copiacontratoemisiontarjeta.jasper';
        this.contratoCopiaReporte.jasperDocs.nombreArchivo = 'COPIA_CONTRATO_EMISION_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.contratoCopiaReporte.jasperDocs.parametros.csolicitud = this.mcampos.csolicitud;
        this.contratoCopiaReporte.jasperDocs.parametros.cpersona = this.mcampos.cpersona;

        //Parametro para que vaya por el proceso TBPMTARJETADOCUMENTO
        this.contratoCopiaReporte.mcampos.firmaTarjeta = true;

        if (event === true) {
            this.contratoCopiaReporte.jasperDocs.generaReporteCore();
        }
    }

    descargarNuevoReporteTarifario(): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.tarifarioReporte.mcampos.csolicitud = String(this.mcampos.csolicitud);
        this.tarifarioReporte.mcampos.idrelacionado = String(this.mcampos.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.tarifarioReporte.mcampos.rutas = this.inicializarRutas();

        this.tarifarioReporte.mcampos.nombreReporteJasper = '37/tarifario.jasper';
        this.tarifarioReporte.mcampos.nombreArchivo = '_TARIFARIO_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.tarifarioReporte.mcampos.parametros = {};
        this.tarifarioReporte.mcampos.parametros.cpersona = this.mcampos.cpersona + '|long';
        this.tarifarioReporte.mcampos.parametros.nproducto = this.nproducto;
        this.tarifarioReporte.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        //Parametro para que vaya por el proceso TBPMTARJETADOCUMENTO
        this.tarifarioReporte.mcampos.firmaTarjeta = true;

        //Parametro para no ejecutar firma de documento
        this.tarifarioReporte.mcampos.firma = 'false';

        this.tarifarioReporte.ejecutarFirma();
    }

    descargarNuevoReporteComprobanteEntrega(event: any): void {

        if (this.estaVacio(this.mcampos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }

        this.comprobanteReporte.mcampos.csolicitud = String(this.mcampos.csolicitud);
        this.comprobanteReporte.mcampos.idrelacionado = String(this.mcampos.csolicitud);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.comprobanteReporte.mcampos.rutas = this.inicializarRutas();

        this.comprobanteReporte.jasperDocs.nombreReporteJasper = '37/comp_entrega_tarjeta.jasper';
        this.comprobanteReporte.jasperDocs.nombreArchivo = '_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.comprobanteReporte.jasperDocs.parametros.csolicitud = this.mcampos.csolicitud;
        this.comprobanteReporte.jasperDocs.parametros.cpersona = this.mcampos.cpersona;

        //Parametro para que vaya por el proceso TBPMTARJETADOCUMENTO
        this.comprobanteReporte.mcampos.firmaTarjeta = true;

        if (event === true) {
            this.comprobanteReporte.jasperDocs.generaReporteCore();
        }
    }

    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.mcampos.identificacion),
            solicitud: String(this.mcampos.csolicitud),
            coperacion: String(this.mcampos.coperacion)
        };
    }

    mostrarCuestionario() {
        let faperturasolicitud = this.integerToDate(this.mcampos.fentregasocio);
        if (this.vefiricarfecha(faperturasolicitud)) {
            this.cuestionarioSegDesComponent.mostrarCuestionario();
        } else {
            this.descargarNuevoReporteSeguroDesgravamen(false);
        }
    }


    ejecutarReporteSeguro(event: any) {
        if (event.completado) {
            this.descargarNuevoReporteSeguroDesgravamen(true);
        }
    }

    vefiricarfecha(fechaapertura: Date): boolean {
        const f1 = new Date(this.fversionreportes.getFullYear(), this.fversionreportes.getMonth(), this.fversionreportes.getDate());
        const f2 = new Date(fechaapertura.getFullYear(), fechaapertura.getMonth(), fechaapertura.getDate());
        return f2.getTime() > f1.getTime();
    }
}
