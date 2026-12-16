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
import { SolicitudPermisoOcupacionalDetalleComponent } from './solicitudPermisoOcupacionalDetalle.component';
import { Dialog } from 'primeng/dialog';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
    selector: 'app-sol-permiso-ocupacional',
    templateUrl: 'solicitudPermisoOcupacional.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, DocsTransaccionModule, SolicitudPermisoOcupacionalDetalleComponent],
})
export class SolicitudPermisoOcupacionalComponent extends BaseComponent implements OnInit, AfterViewInit {

    public fechaMinSalida: Date;
    public fechaMaxSalida: Date;
    public fechaMinRetorno: Date;
    public fechaMaxRetorno: Date;
    public numMinimoDiasSalida: Number;
    public banderaTipoPermiso: Number;
    public aniolimite: Number;
    public tituloTran: String;
    public ctipoPermisoPadreTran: Number;
    public ctipoPermisoTran: Number;
    public cestadocdetalleTran: String;
    public mFiltroDetallePermisoTran: any;

    public fechaMinPermiso: Number;

    @ViewChild('lovpersona', { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
    @ViewChild('dropDownThing') dropDownThing: Dropdown;
    @ViewChild(DocsTransaccionComponent, { static: true }) docsportransaccion: DocsTransaccionComponent;
    @ViewChild('dialogPermiso', { static: true }) dialogPermiso: Dialog;
    @ViewChild(SolicitudPermisoOcupacionalDetalleComponent, { static: true })

    public permisodetalle: SolicitudPermisoOcupacionalDetalleComponent;
    public mostrarDialogPermiso: Boolean = false;
    public editarPermisoEspecial = true;

    public flagdropdown: Boolean = false;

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
        this.fechaMinSalida.setDate(this.fechaMinSalida.getDate() - 60);
        this.fechaMaxSalida.setDate(this.fechaMaxSalida.getDate() + 60);

        this.fechaMinRetorno = new Date();
        this.fechaMaxRetorno = new Date();
        this.fechaMaxRetorno.setDate(this.fechaMaxRetorno.getDate() + 366);

        this.aniolimite = (new Date().getFullYear() + 1);
        this.fechaMinPermiso = (new Date().getFullYear());
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.initParametrosTran();
        this.llamarnuevo = false;
        this.consultarCatalogos();

        if (this.tran === 145 || this.tran === 146) {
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

    crearNuevoSolPermiso() {
        if (!super.validaFiltrosRequeridos()) {
            return;
        }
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
        if (this.tran === 145 || this.tran === 146) {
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
        this.componentedocs.mostrarDocsProceso = registro.esnuevo || !(!registro.esnuevo && registro.ctipopermiso === this.ctipoPermisoTran && registro.cestadocdetalle === this.cestadocdetalleTran);
        if (this.registro.espermiso) {
            this.mostrarDialogPermiso = true;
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
        this.mfiltrosesp = {
            't.cestadocdetalle in ': `('${this.cestadocdetalleTran}', 'APT')`,
            't.ctipopermiso =': `${this.ctipoPermisoTran}`,
            't.cusuarioing =': `'${this.appService.dtoServicios.mradicacion.cusuario}'`
        };
        this.permisodetalle.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.permisodetalle.postQuery(resp);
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
        this.rqMantenimiento.cpersona = this.mfiltros.cpersona;
        if (this.tran === 145) {
            this.rqMantenimiento.mdatos.permisoMedicinaOcupacional = this.registro;
        };
        if (this.tran === 146) {
            this.rqMantenimiento.mdatos.permisoCalamidadDomestica = this.registro;
        };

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
        this.registro.cestadocdetalle = this.cestadocdetalleTran;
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

        const mfiltrosMetodoPermiso: any = { 'ctipopermiso =': this.ctipoPermisoPadreTran };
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

    consultarSubcatalagosTipoPermiso(mfiltrosMetodo: any): any {
        this.encerarConsultaCatalogos();
        const consultaTipoPermiso = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, mfiltrosMetodo);
        consultaTipoPermiso.cantidad = 100;
        this.addConsultaCatalogos('TIPODETALLEPERMISO', consultaTipoPermiso, this.lpermisodetalle, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    onChangetipoPermiso(event) {
        if (event.value != null) {
            this.registro.ctipopermiso = [];
            this.consultarSubcatalagosTipoPermiso(this.mFiltroDetallePermisoTran);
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
        // if (this.docsportransaccion.lAlfrescoDocuments.length === 0) {
        //     this.mostrarMensajeError('NO SE HA PRECARGADO UN DOCUMENTO PARA ESTE PROCESO');
        //     return false;
        // }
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

    fijarLovPersonaSelec(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mfiltrosigual.cpersona = reg.registro.cpersona;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            if (!reg.registro.escontratoactivofunc) {
                this.mostrarMensajeError('PERSONA NO CUENTA CON CONTRATO ACTIVO');
                return;
            }
            this.consultar();
        }
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    validarRegistros(): boolean {
        for (let registro of this.lregistros) {
            let fsalida: number = this.fechaToInteger(this.registro.mdatos.fsalida)
            if (fsalida > registro.fsalida && fsalida >= registro.fretorno) {
                continue;
            } else {
                return false;
            }
        }
        return true;
    }

    initParametrosTran(): void {
        if (this.tran === 145) {
            this.tituloTran = 'Permisos por Medicina Ocupacional';
            this.tituloDialogo = "Solicitud por Medicina Ocupacional";
            this.ctipoPermisoPadreTran = 8;
            this.ctipoPermisoTran = 9;
            this.cestadocdetalleTran = 'INGM';
            this.mFiltroDetallePermisoTran = { 'ctipopermisopadre =': this.ctipoPermisoPadreTran, 'ctipopermiso =': this.ctipoPermisoTran };
        }
        if (this.tran === 146) {
            this.tituloTran = 'Permisos por Calamidad Doméstica';
            this.tituloDialogo = "Solicitud por Calamidad Doméstica";
            this.ctipoPermisoPadreTran = 1;
            this.ctipoPermisoTran = 10;
            this.cestadocdetalleTran = 'INGCD';
            this.mFiltroDetallePermisoTran = { 'ctipopermisopadre =': this.ctipoPermisoPadreTran, 'ctipopermiso =': this.ctipoPermisoTran };
        }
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
}