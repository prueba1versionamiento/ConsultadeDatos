import { Component, OnInit, AfterViewInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { Dropdown } from 'primeng/dropdown';
import { environment } from 'src/environments/environment';
import { SolicitudPermisoEspecialDetalleComponent } from './solicitudPermisoEspecialDetalle.component';
import { Dialog } from 'primeng/dialog';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

interface IListItem {
    cpersona: number;
    ccompania: number;
    value: number;
    ctipopermisopadre?: number;
}

@Component({
    selector: 'app-sol-permisos-especiales',
    templateUrl: 'solicitudPermisosEspeciales.html',
    standalone: true,
    imports: [SharedModule, DocsTransaccionModule, SolicitudPermisoEspecialDetalleComponent],
})
export class SolicitudPermisosEspecialesComponent extends BaseComponent implements OnInit, AfterViewInit {


    public fechaMinSalida: Date;
    public fechaMaxSalida: Date;
    public fechaMinRetorno: Date;
    public fechaMaxRetorno: Date;

    //==Vacaciones ==/
    public fechaMaxSalidaVac: Date;
    public fechaMinRetornoVac: Date;
    public fechaMaxRetornoVac: Date;


    public aniolimite: Number;
    public banderaTipoPermiso: Number;

    public fechaMinPermiso: Number;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
    @ViewChild('dropDownThing') dropDownThing: Dropdown;
    @ViewChild(DocsTransaccionComponent, { static: true }) docsportransaccion: DocsTransaccionComponent;
    @ViewChild('dialogPermiso', { static: true }) dialogPermiso: Dialog;
    @ViewChild('dialogVacaciones', { static: true }) dialogVacaciones: Dialog;
    @ViewChild(SolicitudPermisoEspecialDetalleComponent, { static: true })
    public permisodetalle: SolicitudPermisoEspecialDetalleComponent;
    public mostrarDialogPermiso: Boolean = false;
    public mostrarDialogVacaciones: Boolean = false;
    public editarPermisoEspecial = true;

    public flagdropdown: Boolean = false;
    selectedItem: IListItem;

    public ltipopermiso: SelectItem[] = [{ label: '..', value: null }];
    public lpermisodetalle: SelectItem[] = [{ label: '..', value: null }];
    public lestadopermiso: SelectItem[] = [{ label: '...', value: null }];
    public lfuncionarios: SelectItem[] = [{ label: null, value: null }];
    public lfuncionariosRecu: SelectItem[] = [{ label: '...', value: null }];
    public minfoperiodo: any = {};
    public tituloDialogo: String;
    public motrarFormPermiso: Boolean = false;
    public solicitud: any;
    public estado: any;
    public botonDeshabilitado = true;
    formIsValid: Boolean = true;
    funcionariothu: any;

    constructor(router: Router, appService: AppService, public alertService: AlertService, public cDetector: ChangeDetectorRef) {
        super(router, appService, 'TthuSolVacaciones', 'SOLICITUDVACACIONES', false);
        this.componentehijo = this;
        this.configuracionfecha();
    }
    configuracionfecha() {
        this.fechaMinSalida = new Date();
        this.fechaMaxSalida = new Date();
        this.fechaMaxSalida.setDate(this.fechaMaxSalida.getDate() + 60);

        this.fechaMinRetorno = new Date();
        this.fechaMaxRetorno = new Date();
        this.fechaMaxRetorno.setDate(this.fechaMaxRetorno.getDate() + 366);

        this.fechaMaxSalidaVac = new Date();
        this.fechaMaxSalidaVac.setDate(this.fechaMaxSalidaVac.getDate() + 60);

        this.fechaMinRetornoVac = new Date();
        this.fechaMaxRetornoVac = new Date();
        this.fechaMaxRetornoVac.setDate(this.fechaMaxRetornoVac.getDate() + 366);

        this.aniolimite = (new Date().getFullYear() + 1);

        this.fechaMinPermiso = (new Date().getFullYear());
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
        this.consultarCatalogos();
        let cpersona = this.appService.dtoServicios.mradicacion['cp'];
        this.mfiltrosigual.cpersona = cpersona;
        this.mcampos.npersona = this.appService.dtoServicios.mradicacion.np;
        this.consultar();
        if (this.tran === 141) {
            this.componentedocs = this.docsportransaccion;
            this.componentedocs.cmodulodocs = this.mod;
            this.componentedocs.ctransacciondocs = this.tran;
        }
    }

    ngAfterViewInit() {
        this.mcampos.camposfecha.fsalida = null;
        this.mcampos.camposfecha.fretorno = null;
    }

    moveDate(valor) {

        if (this.registro.mdatos.fretorno) {
            if (this.registro.mdatos.fretorno < this.registro.mdatos.fsalida) {
                this.registro.mdatos.fretorno = null;
            }
        }
        this.fechaMinRetorno = valor;
        this.calcularDiasCalendario();
    }

    moveDateVac(valor) {

        if (this.registro.mdatos.fretorno) {
            if (this.registro.mdatos.fretorno < this.registro.mdatos.fsalida) {
                this.registro.mdatos.fretorno = null;
            }
        }
        let fechaSeleccionada: Date = valor;
        let fechaMinima = new Date(fechaSeleccionada);
        fechaMinima.setDate(fechaSeleccionada.getDate() + 1);
        this.fechaMinRetornoVac = fechaMinima;
    }

    crearNuevoSolVacaciones() {
        if (!super.validaFiltrosRequeridos()) {
            return;
        }
        this.lfuncionarios = [];
        this.lfuncionarios = this.lfuncionariosRecu;
        this.cDetector.detectChanges();
        this.tituloDialogo = "Solicitud de vacaciones";
        this.crearNuevo();
        this.obtenerDatosContrato();
        this.registro.espermiso = false
        this.mostrarDialogVacaciones = true;
        this.registro.escargovacaciones = true;
    }


    crearNuevoSolPermiso() {
        if (!super.validaFiltrosRequeridos()) {
            return;
        }
        this.tituloDialogo = "Solicitud de Permiso";
        this.crearNuevo();
        this.obtenerDatosContrato();
        this.mostrarDialogPermiso = true;
        this.registro.espermiso = true;
        this.lfuncionarios = [];
        this.lfuncionarios.push({
            label: this.funcionariothu.mdatos.nombre, value: this.funcionariothu.pk.cpersona
        });
        this.registro.cpersonaresp = this.funcionariothu.pk.cpersona;
        this.cDetector.detectChanges();
        if (this.tran === 141) {
            this.componentedocs.valoridrelacionado = this.registro.pk;
            this.componentedocs.mostrarDocsProceso = false;
            this.componentedocs.consultarDocumentos();
        }
    }

    actualizar() {
        if (this.registro.espermiso) {
            this.formIsValid = this.validarDatosPermiso();
            if (this.validarDatosPermiso()) {
                this.registro.fsalida = this.fechaToInteger(this.registro.mdatos.fsalida);
                this.registro.fretorno = this.fechaToInteger(this.registro.mdatos.fretorno);
            }
        } else {
            this.formIsValid = this.validarDatosVacaciones();
            if (this.validarDatosVacaciones()) {
                this.registro.fsalida = this.fechaToInteger(this.registro.mdatos.fsalida);
                this.registro.fretorno = this.fechaToInteger(this.registro.mdatos.fretorno);
                this.registro.numhoras = 8 * this.calcularDiasHabilesDates(this.fechaToString(this.registro.mdatos.fsalida), this.fechaToString(this.registro.mdatos.fretorno));
            }
        }


    }

    eliminar() {
        super.eliminar();

        this.eliminarDetalles();
    }

    eliminarDetalles() {
        let ldetalle = this.obtenerDetallePorSolicitud();
        for (const item of ldetalle) {
            this.permisodetalle.selectRegistro(item);
            this.permisodetalle.eliminar();
        }
    }

    cancelar() {
        super.cancelar();
    }

    cerrarDialogPermiso() {
        this.mostrarDialogPermiso = false;
        this.cancelar();
    }

    cerrarDialogoVacaciones() {
        this.mostrarDialogVacaciones = false;
        this.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.permisodetalle.mcampos.csolicitudpadre = this.registro.pk;
        this.permisodetalle.mcampos.idregpadre = this.registro.idreg;

        this.componentedocs.valoridrelacionado = this.registro.pk;
        this.componentedocs.consultarDocumentos();
        this.componentedocs.mostrarSubir = this.registro.esnuevo;
        if (this.validarFechaRegistro(registro)) {
            this.componentedocs.mostrarSubir = true;
            this.componentedocs.componenteprincipal.docup = true;
        } else {
            this.componentedocs.mostrarSubir = false;
            this.componentedocs.componenteprincipal.docup = false;
        }
        //this.componentehijo.docup = registro.esnuevo || (!registro.esnuevo && registro.ctipopermiso === 9 && registro.cestadocdetalle === 'ING');
        this.componentedocs.mostrarDocsProceso = registro.esnuevo || !(!registro.esnuevo && registro.ctipopermiso === 9 && registro.cestadocdetalle === 'INGE');
        if (this.registro.espermiso) {
            this.mostrarDialogPermiso = true;
            this.tituloDialogo = 'Solicitud de permiso'
        } else {
            this.registro.mdatos.editar = false;
            this.mostrarDialogVacaciones = true;
            this.tituloDialogo = 'Solicitud de vacaciones'
        }
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.cestadoccatalogo and i.pk.cdetalle=t.cestadocdetalle');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nrespinmediato', 'i.pk.cpersona = t.cpersonaresp');

        consulta.cantidad = 1000;
        this.addConsulta(consulta);

        const conPermiso = this.permisodetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.permisodetalle.alias, conPermiso);




        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.permisodetalle.mcampos.cpersona = this.mfiltrosigual.cpersona;
        this.mfiltrosesp = { 't.cestadocdetalle in ': `('INGE', 'APT', 'APR') and (t.ctipopermiso in(9) or t.ctipopermiso is null)` };
        this.permisodetalle.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.EMPLEADOS != null) {
            this.lfuncionarios = [];
            this.lfuncionarios.push({ label: "Selecione... ", value: null });
            for (let i = 0; i < resp["EMPLEADOS"].length; i++) {
                this.lfuncionarios.push({ label: resp["EMPLEADOS"][i]["mdatos"]["nombre"], value: resp["EMPLEADOS"][i]["pk"]["cpersona"] });
                this.lfuncionariosRecu = this.lfuncionarios;
            }
        }

        if (resp.EMPLEADOS !== null) {
            this.funcionariothu = null;
            let ldataFuncionarios: any[] = resp.EMPLEADOS;
            this.funcionariothu = ldataFuncionarios.find(funcionario => funcionario.mdatos.cargo === 1 && funcionario.mdatos.area === 11 && funcionario.mdatos.activo === true);
        }


        if (resp["SOLICITUDVACACIONES"] != "") {
            for (let i = 0; i < resp["SOLICITUDVACACIONES"].length; i++) {
                if (this.validarFechaRegistro(resp["SOLICITUDVACACIONES"][i])) {
                    resp["SOLICITUDVACACIONES"][i].mdatos.editar = true;
                }
            }
        }
    }

    grabar(): void {
        this.rqMantenimiento.cpersona = this.mfiltrosigual.cpersona
        this.rqMantenimiento.mdatos.permisoEspecial = this.registro;
        this.actualizar();
        if (this.formIsValid) {
            this.lmantenimiento = []; // Encerar Mantenimiento
            this.crearDtoMantenimiento();
            this.limpiarMensajes();
            super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
            super.addMantenimientoPorAlias(this.permisodetalle.alias, this.permisodetalle.getMantenimiento(2));
            super.grabar();
        }
    }

    public crearDtoMantenimiento() {

    }


    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.permisodetalle.postCommit(resp, this.getDtoMantenimiento(this.permisodetalle.alias));
        if (resp.cod == 'OK') {
            this.alertService.mostrarAlerta('TRANSACCIÓN EJECUTADA', true);
            this.enproceso = false;
            this.consultar();
        }
        if (resp.errorcorreo != undefined) {
            this.mostrarMensajeWarn(resp.errorcorreo);
        }
    }

    private incializarInformacion() {
        this.registro.cpersona = this.mfiltrosigual.cpersona;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.cestadoccatalogo = 9403;
        this.registro.cestadocdetalle = 'INGE';
        this.registro.mdatos.nestado = this.obtenerEtiqueta(this.registro.cestadocdetalle, this.lestadopermiso);
        this.permisodetalle.mcampos.idregpadre = this.registro.idreg;
        this.permisodetalle.mcampos.csolicitudpadre = null;
        this.permisodetalle.mcampos.cpersona = this.registro.cpersona;
    }

    private obtenerDatosContrato() {
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento['CODMODULOORIGEN'] = this.mod;
        metadataMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
        metadataMantenimiento['cmodulo'] = this.mod;
        metadataMantenimiento['ctransaccion'] = 100;
        metadataMantenimiento.cempleado = this.mfiltrosigual.cpersona;
        this.incializarInformacion();
        this.minfoperiodo = {};
        this.limpiarMensajes();
        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.

                if (resp.cod != 'OK') {
                    return;
                }
                this.minfoperiodo = resp.minfoperiodo;

                if (this.minfoperiodo.codverifica === 'THU-0013' && this.registro.espermiso) {
                    this.mostrarMensajeWarn(this.minfoperiodo.msjverifica + ", PERO AÚN ASI PUEDE SOLICITAR UN PERMISO.");
                }
                if (this.minfoperiodo.codverifica === 'THU-0013' && !this.registro.espermiso) {
                    this.mostrarMensajeError(this.minfoperiodo.msjverifica);
                    this.mostrarDialogoGenerico = false;
                    return;
                }


                if (this.estaVacio(this.minfoperiodo.ccontrato)) {
                    this.mostrarMensajeError('NO EXISTE UN CONTRATO ACTIVO');
                    this.mostrarDialogoGenerico = false;
                    return;
                }


                this.incializarInformacion();
                this.registro.cvacacion = this.minfoperiodo.cvacacion;
                this.registro.ccontrato = this.minfoperiodo.ccontrato;
                this.registro.fperiodoinicio = this.minfoperiodo.fperiodoinicio;
                this.registro.fperiodofin = this.minfoperiodo.fperiodofin;
                this.registro.cvacacion = this.minfoperiodo.cvacacion;
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }

    clikEspermiso() {
        this.registro.espermiso = Number(this.registro.espermiso);

        if (this.registro.espermiso == 0) {
            this.registro.ctipopermiso = null;
        }
    }

    estaPendiente() {
        if (this.estaVacio(this.registro.faprobacion) && this.estaVacio(this.registro.fniega)) {
            return true;
        }
        return false;
    }

    public obtenerDetallePorSolicitud() {
        const ldetallepermiso = [];
        if (this.estaVacio(this.registro)) {
            return ldetallepermiso;
        }

        for (let item of this.permisodetalle.lregistros) {
            if (this.registro.pk === item.pk.csolicitud || this.registro.idreg === item.mdatos.idregpadre) {
                ldetallepermiso.push(item);
            }
        }

        return ldetallepermiso;
    }


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosMetodoPermiso: any = { 'ctipopermiso =': 8 };
        const consultaTipoPermiso = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, mfiltrosMetodoPermiso);
        consultaTipoPermiso.cantidad = 100;
        this.addConsultaCatalogos('TIPOPERMISO', consultaTipoPermiso, this.ltipopermiso, super.llenaListaCatalogo, 'pk');



        const consEstPermiso = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9403 });
        consEstPermiso.cantidad = 50;
        this.addConsultaCatalogos('ESTADOPERSMISOS', consEstPermiso, this.lestadopermiso, super.llenaListaCatalogo, 'pk');


        const mfiltrosMetodo: any = {
            'pk.ccompania =': this.appService.dtoServicios.mradicacion.ccompania,
            't.pk.cpersona ': ' in (select j.pk.cpersona from TthuEmpleadoContrato j where j.activo = 1)'
        }
        const consEmpleado = super.crearConsulta('TthuEmpleado', 'Y', 't.pk.cpersona', {}, mfiltrosMetodo);
        consEmpleado.cantidad = 1000;
        consEmpleado.addSubquery('TperPersonaDetalle', 'nombre', 'nombre', 'i.pk.cpersona = t.pk.cpersona');
        consEmpleado.addSubquery('TthuEmpleadoCargo', 'ccargo', 'cargo', 'i.pk.cpersona = t.pk.cpersona and i.ccargo = 1 and i.carea = 11 and i.activo = 1');
        consEmpleado.addSubquery('TthuEmpleadoCargo', 'carea', 'area', 'i.pk.cpersona = t.pk.cpersona and i.ccargo = 1 and i.carea = 11 and i.activo = 1');
        consEmpleado.addSubquery('TthuEmpleadoCargo', 'activo', 'activo', 'i.pk.cpersona = t.pk.cpersona and i.ccargo = 1 and i.carea = 11 and i.activo = 1');
        this.addConsultaPorAlias("EMPLEADOS", consEmpleado);

        this.ejecutarConsultaCatalogos();
    }


    consultarSubcatalagosTipoPermiso(permisoPadre: number = 1): any {
        this.encerarConsultaCatalogos();
        const mfiltrosMetodo: any = { 'ctipopermisopadre =': permisoPadre };
        const consultaTipoPermiso = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, mfiltrosMetodo);
        consultaTipoPermiso.cantidad = 100;
        this.addConsultaCatalogos('TIPODETALLEPERMISO', consultaTipoPermiso, this.lpermisodetalle, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    onChangetipoPermiso(event) {
        if (event.value != null) {
            // this.dropDownThing.updateSelectedOption(null);// = <someValueNotInTheDropdown'sList>;
            this.registro.ctipopermiso = [];
            this.consultarSubcatalagosTipoPermiso(event.value);
            this.flagdropdown = true;
        }
        else {
            this.flagdropdown = false;
        }
    }


    onChangereglasDetalledepermiso(event) {
    }


    validarDatosPermiso() {
        if (this.estaVacio(this.registro.numhoras)) {
            this.mostrarMensajeError('INGRESE EL NÚMERO DE HORAS');
            return false;
        }
        if (Number(this.registro.numhoras) <= 0) {
            this.mostrarMensajeError('EL NÚMERO DE HORAS DEBE SER MAYOR A CERO(0)');
            return false;
        }

        if (this.estaVacio(this.registro.mdatos.fsalida)) {
            this.mostrarMensajeError('SELECCIONE LA FECHA DE SALIDA');
            return false;
        }
        if (this.estaVacio(this.registro.mdatos.fretorno)) {
            this.mostrarMensajeError('SELECCIONE LA FECHA DE RETORNO');
            return false;
        }
        if (this.estaVacio(this.registro.ctipopermiso)) {
            this.mostrarMensajeError('SELECCIONE EL TIPO Y DETALLE DE PERMISO');
            return false;
        }
        if (this.estaVacio(this.registro.cpersonaresp)) {
            this.mostrarMensajeError('SELECCIONE RESPONSABLE INMEDIATO');
            return false;
        }
        if (!this.validarNumeroHorasConFechas(this.registro.numhoras, this.registro.mdatos.fsalida, this.registro.mdatos.fretorno)) {
            this.mostrarMensajeWarn('VERIFIQUE EL NÚMERO DE HORAS');
            return false;
        }

        if (this.docsportransaccion.lAlfrescoDocuments.length === 0) {
            this.mostrarMensajeError('NO SE HA PRECARGADO UN DOCUMENTO PARA ESTE PROCESO');
            return false;
        }
        return true;
    }

    validarDatosVacaciones() {
        if (this.estaVacio(this.registro.mdatos.fsalida)) {
            this.mostrarMensajeError('SELECCIONE LA FECHA DE SALIDA');
            return false;
        }
        if (this.estaVacio(this.registro.mdatos.fretorno)) {
            this.mostrarMensajeError('SELECCIONE LA FECHA DE RETORNO');
            return false;
        }
        if (this.estaVacio(this.registro.cpersonaresp)) {
            this.mostrarMensajeError('SELECCIONE RESPONSABLE INMEDIATO');
            return false;
        }
        return true;
    }

    validarNumeroHorasConFechas(numHoras, fSalida, fRetorno) {
        let fSalidaAux = this.fechaToInteger(fSalida);
        let fRetornoAux = this.fechaToInteger(fRetorno);
        var horasCorrectas = false;
        //let horasPermiso = 8 * this.calcularDiasHabilesDates(this.fechaToString(fSalida), this.fechaToString(fRetorno))
        if (fSalidaAux === fRetornoAux) {
            if (numHoras <= 8) {
                horasCorrectas = true;
            }
        } else {
            //if (Number(numHoras) === horasPermiso) {
            horasCorrectas = true;
            //}
        }
        return horasCorrectas;
    }


    calcularDiasHabilesDates(d0, d1) {

        var startDate: any = this.parseDate(d0);
        var endDate: any = this.parseDate(d1);
        // Validate input
        if (endDate < startDate) {
            return 0;
        }
        // Calculate days between dates
        var millisecondsPerDay = 86400 * 1000; // Day in milliseconds
        startDate.setHours(0, 0, 0, 1);  // Start just after midnight
        endDate.setHours(23, 59, 59, 999);  // End just before midnight
        var diff = endDate - startDate;  // Milliseconds between datetime objects
        var days = Math.ceil(diff / millisecondsPerDay);

        /*
        // Subtract two weekend days for every week in between
        var weeks = Math.floor(days / 7);
        days -= weeks * 2;

        // Handle special cases
        var startDay = startDate.getDay();
        var endDay = endDate.getDay();

        // Remove weekend not previously removed.
        if (startDay - endDay > 1) {
            days -= 2;
        }
        // Remove start day if span starts on Sunday but ends before Saturday
        if (startDay == 0 && endDay != 6) {
            //days--;
        }
        // Remove end day if span ends on Saturday but starts after Sunday
        if (endDay == 6 && startDay != 0) {
            days--;
        }
        /* Here is the code */
        days--;   // se resta un dia porque es la FECHA DE RETORNO, se excluye ese dia de las vacaciones.
        return days;
    }

    parseDate(input) {
        // Transform date from text to date
        var parts = input.match(/(\d+)/g);
        // new Date(year, month [, date [, hours[, minutes[, seconds[, ms]]]]])
        return new Date(parts[0], parts[1] - 1, parts[2]); // months are 0-based
    }

    sumarDias(fecha, dias) {
        let fechaAux = new Date(fecha);
        fechaAux.setDate(fechaAux.getDate() + dias);
        return fechaAux;
    }

    calcularDiasCalendario() {

        if (this.estaVacio(this.registro.numhoras)) {
            this.mostrarMensajeError('INGRESE EL NÚMERO DE HORAS');
            return false;
        }
        if (this.estaVacio(this.registro.mdatos.fsalida)) {
            this.mostrarMensajeError('SELECCIONE LA FECHA DE SALIDA');
            return false;
        }
        var numeroHoras = Number(this.registro.numhoras)
        if (numeroHoras < 8) {
            this.registro.mdatos.fretorno = this.registro.mdatos.fsalida
        } else {
            var numDias = Math.trunc(numeroHoras / 8)
            this.registro.mdatos.fretorno = this.sumarDias(this.registro.mdatos.fsalida, numDias);
        }
    }

    limpiarDatos() {
        this.registro.mdatos.fretorno = null;
        this.registro.mdatos.fsalida = null;
    }

    validarFechaRegistro(registro: any): boolean {
        let fechaIngreso = new Date(parseInt(registro.fingreso));
        let fingresoRegistro = this.fechaToInteger(fechaIngreso);
        let factual = new Date();
        let fechaActualInt = this.fechaToInteger(factual);
        if (fingresoRegistro === fechaActualInt && registro.espermiso) {
            return true;
        }
        return false;
    }
}
