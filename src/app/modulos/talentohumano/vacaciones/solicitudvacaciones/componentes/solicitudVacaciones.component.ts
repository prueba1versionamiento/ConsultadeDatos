import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SolicitudPermisoDetalleComponent } from './solicitudPermisoDetalle.component';
import { Dropdown } from 'primeng/dropdown';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

interface IListItem {
    cpersona: number;
    ccompania: number;
    value: number;
    ctipopermisopadre?: number;
}

@Component({
    selector: 'app-sol-vacaciones',
    templateUrl: 'solicitudVacaciones.html',
    standalone: true,
    imports: [SharedModule, SolicitudPermisoDetalleComponent],
})
export class SolicitudVacacionesComponent extends BaseComponent implements OnInit, AfterViewInit {


    public fechaMinSalida: Date;
    public fechaMaxSalida: Date;
    public fechaMinRetorno: Date;
    public fechaMaxRetorno: Date;

    //==Vacaciones ==/
    public fechaMinSalidaVac: Date;
    public fechaMaxSalidaVac: Date;
    public fechaMinRetornoVac: Date;
    public fechaMaxRetornoVac: Date;


    public aniolimite: Number;
    public banderaTipoPermiso: Number;
    public fechaMinPermiso: Number;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
    @ViewChild('dropDownThing') dropDownThing: Dropdown;
    @ViewChild(SolicitudPermisoDetalleComponent, { static: true })
    public permisodetalle: SolicitudPermisoDetalleComponent;

    public flagdropdown: Boolean = false;
    selectedItem: IListItem;
    public minDate = new Date();

    public ltipopermiso: SelectItem[] = [{ label: '..', value: null }];
    public lpermisodetalle: SelectItem[] = [{ label: '..', value: null }];
    public lestadopermiso: SelectItem[] = [{ label: '...', value: null }];
    public lfuncionarios: SelectItem[] = [{ label: null, value: null }];
    public minfoperiodo: any = {};
    public tituloDialogo: String;
    public motrarFormPermiso: Boolean = false;
    public solicitud: any;
    public estado: any;
    public botonDeshabilitado = true;
    public cargandoInicial = true;

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TthuSolVacaciones', 'SOLICITUDVACACIONES', false);
        this.componentehijo = this;
        this.configuracionfecha();
    }
    configuracionfecha() {
        this.fechaMinSalida = new Date();
        this.fechaMaxSalida = new Date();
        this.fechaMaxSalida.setDate(this.fechaMaxSalida.getDate() + 365);

        this.fechaMinRetorno = new Date();
        this.fechaMaxRetorno = new Date();
        this.fechaMaxRetorno.setDate(this.fechaMaxRetorno.getDate() + 366);

        this.fechaMinSalidaVac = new Date();
        this.fechaMaxSalidaVac = new Date();
        this.fechaMaxSalidaVac.setDate(this.fechaMaxSalidaVac.getDate() + 365);

        this.fechaMinRetornoVac = new Date();
        this.fechaMaxRetornoVac = new Date();
        this.fechaMaxRetornoVac.setDate(this.fechaMaxRetornoVac.getDate() + 366);

        this.aniolimite = (new Date().getFullYear() + 1);

        this.fechaMinPermiso = (new Date().getFullYear());
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
        this.cargandoInicial = true;
        this.consultarCatalogos();
        let cpersona = this.appService.dtoServicios.mradicacion['cp'];
        this.mfiltrosigual.cpersona = cpersona;
        this.mcampos.npersona = this.appService.dtoServicios.mradicacion.np;
        this.consultar();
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
        this.fechaMinRetornoVac.setDate(fechaSeleccionada.getDate() + 1);
    }

    crearNuevoSolVacaciones() {
        if (!super.validaFiltrosRequeridos()) {
            return;
        }
        this.tituloDialogo = "Solicitud de vacaciones";
        this.crearNuevo();
        this.obtenerDatosContrato();
        this.registro.espermiso = false
        this.motrarFormPermiso = false;
        this.registro.escargovacaciones = true;
    }

    crearNuevoSolPermiso() {
        if (!super.validaFiltrosRequeridos()) {
            return;
        }
        this.tituloDialogo = "Solicitud de Permiso";
        this.crearNuevo();
        this.obtenerDatosContrato();
        this.registro.espermiso = true;
        this.motrarFormPermiso = true;
    }

    actualizar() {
        if (this.registro.espermiso) {
            if (this.validarDatosPermiso()) {
                this.registro.fsalida = this.fechaToInteger(this.registro.mdatos.fsalida);
                this.registro.fretorno = this.fechaToInteger(this.registro.mdatos.fretorno);
                super.actualizar();
            }
        } else {
            if (this.validarDatosVacaciones()) {
                this.registro.fsalida = this.fechaToInteger(this.registro.mdatos.fsalida);
                this.registro.fretorno = this.fechaToInteger(this.registro.mdatos.fretorno);
                this.registro.numhoras = 8 * this.calcularDiasHabilesDates(this.fechaToString(this.registro.mdatos.fsalida), this.fechaToString(this.registro.mdatos.fretorno));
                super.actualizar();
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

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.permisodetalle.mcampos.csolicitudpadre = this.registro.pk;
        this.permisodetalle.mcampos.idregpadre = this.registro.idreg;

        if (this.registro.espermiso) {
            this.motrarFormPermiso = true;
        } else {
            this.motrarFormPermiso = false;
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

        consulta.cantidad = 1000;
        this.addConsulta(consulta);

        const conPermiso = this.permisodetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.permisodetalle.alias, conPermiso);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.permisodetalle.mcampos.cpersona = this.mfiltrosigual.cpersona;
        this.permisodetalle.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        const creandoRegistroNuevo = this.mostrarDialogoGenerico && this.registro?.esnuevo === true;
        const registroEnEdicion = creandoRegistroNuevo ? this.registro : null;
        super.postQueryEntityBean(resp);
        if (creandoRegistroNuevo) {
            this.registro = registroEnEdicion;
            this.mostrarDialogoGenerico = true;
        }
        this.cargandoInicial = false;
        this.consultarEmpleados();
    }

    grabar(): void {
        this.rqMantenimiento.cpersona = this.mfiltrosigual.cpersona;
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.permisodetalle.alias, this.permisodetalle.getMantenimiento(2));
        super.grabar();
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
        this.registro.cestadocdetalle = 'ING';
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

        const mfiltrosMetodo: any = {
            'ctipopermisopadre =': 0
            , 'ctipopermiso': ' not in (8, 9)'
        };
        const consultaTipoPermiso = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, mfiltrosMetodo);
        consultaTipoPermiso.cantidad = 100;
        this.addConsultaCatalogos('TIPOPERMISO', consultaTipoPermiso, this.ltipopermiso, super.llenaListaCatalogo, 'pk');



        const consEstPermiso = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9403 });
        consEstPermiso.cantidad = 50;
        this.addConsultaCatalogos('ESTADOPERSMISOS', consEstPermiso, this.lestadopermiso, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }


    consultarSubcatalagosTipoPermiso(permisoPadre: number = 1): any {
        this.encerarConsultaCatalogos();
        const mfiltrosMetodo: any = { 'ctipopermisopadre =': permisoPadre };
        if (permisoPadre == 1) {
            mfiltrosMetodo['ctipopermiso'] = 'not in (10)';
        }
        const consultaTipoPermiso = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, mfiltrosMetodo);
        consultaTipoPermiso.cantidad = 100;
        this.addConsultaCatalogos('TIPODETALLEPERMISO', consultaTipoPermiso, this.lpermisodetalle, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    onChangetipoPermiso(event) {
        if (event.value == null) {
            this.flagdropdown = false;
        }
        else {
            this.registro.ctipopermiso = [];
            this.consultarSubcatalagosTipoPermiso(event.value);
            this.flagdropdown = true;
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
        if (!this.validarRegistros()) {
            this.mostrarMensajeError('LAS FECHAS INGRESADAS YA ESTÁN EN USO, POR FAVOR SELECCIONE OTRO RANGO DE FECHAS')
            return false;
        }
        if (!this.validarDetalleHoras()) {
            this.mostrarMensajeError('LA FECHA INGRESADA EN EL DETALLE DE HORAS ESTA FUERA DEL RANGO DE FECHAS DEFINIDAS EN LA SOLICITUD')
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
        if (!this.validarRegistros()) {
            this.mostrarMensajeError('LAS FECHAS INGRESADAS YA ESTÁN EN USO, POR FAVOR SELECCIONE OTRO RANGO DE FECHAS')
            return false;
        }
        return true;
    }

    validarNumeroHorasConFechas(numHoras, fSalida, fRetorno) {
        let fSalidaAux = this.fechaToInteger(fSalida);
        let fRetornoAux = this.fechaToInteger(fRetorno);
        var horasCorrectas = false;
        if (fSalidaAux === fRetornoAux) {
            if (numHoras <= 8) {
                horasCorrectas = true;
            }
        } else {
            horasCorrectas = true;
        }
        return horasCorrectas;
    }


    calcularDiasHabilesDates(d0, d1) {

        var startDate: any = this.parseDate(d0);
        var endDate: any = this.parseDate(d1);
        if (endDate < startDate) {
            return 0;
        }
        // Calculate days between dates
        var millisecondsPerDay = 86400 * 1000; // Day in milliseconds
        startDate.setHours(0, 0, 0, 1);  // Start just after midnight
        endDate.setHours(23, 59, 59, 999);  // End just before midnight
        var diff = endDate - startDate;  // Milliseconds between datetime objects
        var days = Math.ceil(diff / millisecondsPerDay);
        days--;   // se resta un dia porque es la FECHA DE RETORNO, se excluye ese dia de las vacaciones.
        return days;
    }

    parseDate(input) {
        // Transform date from text to date
        var parts = input.match(/(\d+)/g);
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

    validarRegistros(): boolean {
        for (let registro of this.lregistros) {
            if (registro.cestadocdetalle === 'ING' || registro.cestadocdetalle === 'APT' || registro.cestadocdetalle === 'APR' || registro.cestadocdetalle === 'APG') {
                let fsalida: number = this.fechaToInteger(this.registro.mdatos.fsalida)
                if (fsalida > registro.fsalida && fsalida >= registro.fretorno) {
                    continue;
                } else {
                    return false;
                }
            }
        }
        return true;
    }

    validarDetalleHoras(): boolean {
        var lhorasdetalleSol = [];
        lhorasdetalleSol = this.permisodetalle.lregistros;
        var fsalidaSol = this.fechaToInteger(this.registro.mdatos.fsalida);
        var fretornoSol = this.fechaToInteger(this.registro.mdatos.fretorno);

        if (lhorasdetalleSol.length > 0) {
            for (let item of lhorasdetalleSol) {
                if (item.esnuevo) {
                    if (item.fpermiso >= fsalidaSol && item.fpermiso <= fretornoSol) {
                        continue;
                    } else {
                        return false;
                    }
                }
            }
            return true;
        }
        return true;
    }

    public consultarEmpleados() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'DATOSEMPLEADO';
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    if (resp["EMPLEADOS"] != null) {
                        this.lfuncionarios = [];
                        this.lfuncionarios.push({ label: "Selecione... ", value: null });
                        for (const [nombre, cpersona] of resp["EMPLEADOS"]) {
                            this.lfuncionarios.push({ label: nombre, value: cpersona });
                        }
                    }
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }
}