import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTarjetaTransaccionComponent } from '@cima/modulos/tarjetacredito/lov/lovtarjetatransaccion/componentes/lov.tarjetaTransaccion.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { ValidadorHuellaTramitesComponent } from '@cima/modulos/biometria/huella/util/validadorhuellatramites/validadorHuellaTramites.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { CuestionarioSegDesgravamenTarjetaComponent } from '../../preguntassegurodesgravamen/componentes/cuestionarioSegDesgravamenTarjeta.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { PipesModule } from '@cima/util/pipes/pipes.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { CuestionarioSegDesgravamentModule } from '../../preguntassegurodesgravamen/cuestionarioSegDesgravamenTarjeta.module';

@Component({
    selector: 'app-entrega-socio',
    templateUrl: 'entregaSocio.html',
    standalone: true,
    imports: [SharedModule, LovTarjetaTransaccionComponent, LovPersonasComponent, JasperModule, PipesModule, ValidadorHuellaTramitesComponent, DocsTramitesModule, CuestionarioSegDesgravamentModule],
})
export class EntregaSocioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovTarjetaTransaccionComponent, { static: false })
    private lovTarjetaTransaccion: LovTarjetaTransaccionComponent;

    @ViewChild(CuestionarioSegDesgravamenTarjetaComponent, { static: false })
    cuestionarioSegDesComponent: CuestionarioSegDesgravamenTarjetaComponent;


    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('solicitud', { static: false })
    public jasper: JasperComponent;

    @ViewChild('contrato', { static: false })
    public contrato: JasperComponent;

    @ViewChild(ValidadorHuellaTramitesComponent, { static: true })
    validaHuellaTramiteComponent: ValidadorHuellaTramitesComponent;

    @ViewChild('contratoReporte', { static: false })
    public contratoReporte: DocsTramitesComponent;

    @ViewChild('contratoCopiaReporte', { static: false })
    public contratoCopiaReporte: DocsTramitesComponent;

    @ViewChild('seguroReporte', { static: false })
    public seguroReporte: DocsTramitesComponent;

    @ViewChild('comprobanteReporte', { static: false })
    public comprobanteReporte: DocsTramitesComponent;

    @ViewChild('tarifarioReporte', { static: false })
    public tarifarioReporte: DocsTramitesComponent;


    @ViewChild('solicitudTarjetaReporte', { static: false })
    public solicitudTarjetaReporte: DocsTramitesComponent;

    totalN: number;

    registroTransferencia: any;

    paramtmp: any = new Object();

    private registroSeleccionadoMultiple: any;

    mostrarReportes: boolean = false;
    segurodesgravament: boolean = false;
    estarjeta: boolean = true;
    nproducto: string = null;
    cdocumentoSeguro: number = 4;
    cdocumentoContratoOriginal: number = 5;
    cdocumentoContratoCopia: number = 6;
    cdocumentoComprobante: number = 7;
    cdocumentoTarifario: number = 8;
    cdocumentoSolicitudTarjeta: number = 3;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    constructor(router: Router, appService: AppService) {// ya estan definidos los alias
        super(router, appService, 'TtcrTransferenciaDetalle', 'LTRANSFDETALLE', false, true); // true cuendo es pk compuesto
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }


    ngAfterViewInit() {

    }

    crearNuevo() {// primero crea un registro
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
    }

    actualizar() { // Cuando doy confirmar se ejecuta
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        // this.rqConsulta.mdatos.CODIGOCONSULTA = 'TRANSFERENCIA-DENOMINA';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TtcrOperacion', 'cpersona', 'cpersona', 'i.pk=t.pk.coperacion');
        consulta.addSubquery('TtcrOperacion', 'nombretarjeta', 'nombretarjeta', 'i.pk=t.pk.coperacion');
        consulta.addSubquery('TtcrOperacion', 'numerotarjeta', 'numerotarjeta', 'i.pk=t.pk.coperacion');
        consulta.addSubquery('TtcrOperacion', 'cupoautorizado', 'cupoautorizado', 'i.pk=t.pk.coperacion');
        consulta.addSubquery('TtcrOperacion', 'segurodesgravamen', 'segurodesgravamen', 'i.pk=t.pk.coperacion');
        consulta.addSubquery('TtcrOperacion', 'firmadigital', 'nfirmadigital', 'i.pk=t.pk.coperacion');
        consulta.addSubquery('TtcrOperacion', 'csolicitud', 'csolicitud', 'i.pk=t.pk.coperacion and i.cpersona in (select s.cpersona from TtcrSolicitud s where s.pk = i.csolicitud)'); // para mostrar las personas con la solicitud principal
        consulta.addSubqueryPorSentencia('select p.nombre from TgenTipoProducto p where (p.pk.cmodulo, p.pk.cproducto, p.pk.ctipoproducto) = (select a.cmodulo, a.cproducto, a.ctipoproducto from TtcrOperacion a where a.pk=t.pk.coperacion)', 'nproducto');
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mfiltrosesp.pk_coperacion = 'in (select pk from TtcrOperacion where cestatus = \'REC\')';
        } else {
            this.mfiltrosesp.pk_coperacion = 'in (select pk from TtcrOperacion where cestatus = \'REC\' and cpersona = \'' + this.mcampos.cpersona + '\')';
        }
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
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

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {

        this.cuestionarioSegDesComponent.postQueryCatalogos(resp);

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
    }


    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mcampos.nombreSucursalOrigen)) {
            this.mostrarMensajeError('SUCURSAL REQUERIDA');
            return;
        }
        if (this.estaVacio(this.mcampos.nombreAgenciaOrigen)) {
            this.mostrarMensajeError('AGENCIA REQUERIDA');
            return;
        }
        if (!this.validarselecionados()) {
            this.mostrarMensajeError('SELECCIONE UN REGISTRO PARA REALIZAR LA ENTREGA');
            return;
        }


        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.fingreso = this.registroTransferencia.fingreso;
        this.rqMantenimiento.cusuarioorigen = this.registroTransferencia.cusuarioorigen;
        this.rqMantenimiento.secuencia = this.registroTransferencia.secuencia;
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;

        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public validarselecionados() {
        var cont = 0;
        this.lregistros.forEach(function (r) {
            if (r.mdatos.entregasocio)
                cont++;
        });
        return cont == 1;
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            super.postCommitEntityBean(resp);
            this.descargarReporteContrato(this.registro);
        }
    }


    /**Muestra lov de Caja Transferencia */
    mostrarLovCajaTransferencia(): void {
        this.lovTarjetaTransaccion.mfiltros.estatus = 'P';
        this.lovTarjetaTransaccion.mfiltrosigual.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
        this.lovTarjetaTransaccion.consultar();
        this.lovTarjetaTransaccion.showDialog();
    }

    /**Retorno de lov Caja Transferencia. */
    fijarLovCajaTransferenciaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registroTransferencia = reg.registro;
            this.mfiltros.pk_fingreso = reg.registro.fingreso;
            this.mfiltros.pk_cusuarioorigen = reg.registro.cusuarioorigen;
            this.mfiltros.pk_secuencia = reg.registro.secuencia;
            this.mcampos.nombreSucursalOrigen = reg.registro.nombreSucursalOrigen;
            this.mcampos.nombreAgenciaOrigen = reg.registro.nombreAgenciaOrigen;
        }
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        if (this.estaVacio(this.mfiltros.pk_fingreso)) {
            this.mostrarMensajeError('SELECCIONE UNA TRANSFERENCIA ANTES DE UNA PERSONA');
            return;
        }
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.npersona = reg.registro.nombre;
        }
    }

    seleccionarRegistroEntrega(reg: any) {
        if (reg.mdatos.entregasocio == true) {
            this.mcampos.coperacion = reg.pk.coperacion;
            this.registroSeleccionadoMultiple = { ...reg }
            this.registro = { ...this.registroSeleccionadoMultiple };
            this.validaHuellaTramiteComponent.cambioEstadoHuella(reg.mdatos.nfirmadigital);
            this.validaHuellaTramiteComponent.fijarDatosPersonaConsultaFirmantes({ cpersona: reg.mdatos.cpersona }, false, 'respuestaVerificacionHuella');
        }
    }

    /**
     * Metodo de respuesta de la validacion de la huella.
     * @param resp
     */
    respuestaVerificacionHuella(resp: boolean) {
        if (resp == undefined) return;
        this.registroSeleccionadoMultiple.mdatos.entregasocio = resp;
        this.registro = { ...this.registroSeleccionadoMultiple };
    }

    muestraReporte(reg) {
        if (reg.mdatos?.entregasocio === true && reg.mdatos?.csolicitud !== null) {
            return true;
        } else {
            return false;
        }
    }

    public descargarSolicitudTarjeta(reg): void {
        if (this.estaVacio(reg.mdatos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }
        this.mcampos.csolicitud = reg.mdatos.csolicitud;
        this.jasper.nombreReporteJasper = '37/solicitudtarjetacredito.jasper';
        this.jasper.nombreArchivo = 'SOLICITUD_TARJETA_' + this.mcampos.csolicitud;

        // Agregar parametros
        this.jasper.parametros.csolicitud = this.mcampos.csolicitud;
        this.jasper.parametros.cpersona = this.mcampos.cpersona + "|long";

        this.jasper.generaReporteCore();
    }

    public descargarReporteContrato(reg): void {
        if (this.estaVacio(reg.mdatos.csolicitud)) {
            return this.mostrarMensajeError('FALTA EL CODIGO DE LA SOLICITUD.')
        }
        this.mostrarReportes = true;
        this.mcampos.coperacion = reg.pk.coperacion;
        this.mcampos.csolicitud = reg.mdatos.csolicitud;
        this.mcampos.cpersona = reg.mdatos.cpersona;
        this.segurodesgravament = reg.mdatos.segurodesgravamen;
        this.nproducto = reg.mdatos.nproducto;


        this.cuestionarioSegDesComponent.coperacion = reg.pk.coperacion;
        this.cuestionarioSegDesComponent.mcampos.cpersonaprincipal = this.mcampos.cpersona;
        this.cuestionarioSegDesComponent.mcampos.npersona = this.mcampos.npersona;
        this.cuestionarioSegDesComponent.consultar();

        /*this.contrato.nombreReporteJasper = '37/contratoemisiontarjeta.jasper';
        this.contrato.nombreArchivo = 'CONTRATO_EMISION_TARJETA_' + this.mcampos.csolicitud;

        this.paramtmp.cpersona = this.mcampos.cpersona;
        this.paramtmp.csolicitud = this.mcampos.csolicitud;

        //Agregar reportes
        this.contrato.agregarReporte('37/copiacontratoemisiontarjeta.jasper');
        if (reg.mdatos.segurodesgravamen) {
          this.contrato.agregarReporte('37/solicitudsegurodesgravamen.jasper', this.paramtmp);
        }
        this.contrato.agregarReporte('37/comp_entrega_tarjeta.jasper', this.paramtmp);
        this.contrato.agregarReporte('37/tarifario.jasper', this.paramtmp);

        // Agregar parametros
        this.contrato.parametros.csolicitud = this.mcampos.csolicitud;
        this.contrato.parametros.cpersona = this.mcampos.cpersona;

        this.contrato.generaReporteCore();*/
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

        //parametro para nuevo reporte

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

    mostrarCuestionario() {
        this.cuestionarioSegDesComponent.mostrarCuestionario();
    }

    ejecutarReporteSeguro(event: any) {
        if (event.completado) {
            this.descargarNuevoReporteSeguroDesgravamen(true);
        }
    }

}
