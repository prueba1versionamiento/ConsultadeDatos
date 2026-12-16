import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
    selector: 'app-sol-vacaciones-pagadas',
    templateUrl: 'solicitudVacacionesPagadas.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, DocsTransaccionModule],
})
export class SolicitudVacacionesPagadasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('lovpersona', { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public lestadovacaciones: SelectItem[] = [{ label: '...', value: null }];
    public ltipovacaciones: SelectItem[] = [{ label: '..', value: null }];
    public lfuncionarios: SelectItem[] = [{ label: null, value: null }];

    public fechaMinSalida: Date;
    public fechaMaxSalida: Date;
    public fechaMinRetorno: Date;
    public fechaMaxRetorno: Date;

    //==Vacaciones ==/
    public fechaMinSalidaVac: Date;
    public fechaMaxSalidaVac: Date;
    public fechaMinRetornoVac: Date;
    public fechaMaxRetornoVac: Date;
    public minfoperiodo: any = {};

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuSolVacaciones', 'SOLICITUDVACACIONES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();

        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = 14;
        this.componentedocs.ctransacciondocs = 140;
    }

    ngAfterViewInit() {
        this.mcampos.camposfecha.fsalida = null;
    }

    crearNuevoSolVacaciones() {
        if (!super.validaFiltrosRequeridos()) {
            return;
        }
        this.crearNuevo();
        this.obtenerDatosContrato();
        this.registro.cpersonaresp = this.lfuncionarios[0].value;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.cpersona = this.mfiltros.cpersona;
        this.registro.espermiso = false
        this.registro.escargovacaciones = true;
        this.componentedocs.valoridrelacionado = this.registro.pk;
        this.componentedocs.consultarDocumentos();

    }

    actualizar() {
        super.actualizar();
    }

    actualizarFecha() {
        this.registro.fsalida = this.fechaToInteger(this.registro.mdatos.fsalida);
        this.registro.fretorno = this.fechaToInteger(this.registro.mdatos.fretorno);
        //super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        this.componentedocs.valoridrelacionado = this.registro.pk;
        this.componentedocs.consultarDocumentos();
        this.componentedocs.mostrarSubir = false;
        this.componentedocs.componenteprincipal.docup = false;
        super.selectRegistro(registro);
    }

    consultar() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.cestadoccatalogo and i.pk.cdetalle=t.cestadocdetalle');
        consulta.addSubquery('TthuTipoPermiso', 'nombre', 'tipopermiso', 'i.pk = t.ctipopermiso');
        consulta.cantidad = 1000;
        this.addConsulta(consulta);

        const filtrosTthu: any = {
            'pk.cpersona =': ` (select x.pk.cpersona from TthuEmpleadoCargo x where x.ccargo = 1 and x.carea = 11 and x.activo = 1 and x.pk.ccompania = ${this.appService.dtoServicios.mradicacion.ccompania})`
        }
        const consEmpleado = super.crearConsulta('TthuEmpleado', 'y', 't.pk.cpersona', null, filtrosTthu);
        consEmpleado.cantidad = 1000;
        consEmpleado.addSubquery('TperPersonaDetalle', 'nombre', 'nombre', 'i.pk.cpersona = t.pk.cpersona');
        this.addConsultaPorAlias("EMPLEADOS", consEmpleado);
        super.consultar();
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.cpersona = this.lovPersonas.registro.cpersona;
        this.mfiltros.cestadocdetalle = 'PG';
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.EMPLEADOS != null) {
            this.lfuncionarios = [];
            this.lfuncionarios.push({ label: resp.EMPLEADOS.mdatos.nombre, value: resp.EMPLEADOS.pk.cpersona });
        }


    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        if (this.validarHorasSolicitud() && this.validarDatosSolicitud()) {
            this.actualizarFecha();
            this.validarDocumento();
            this.limpiarMensajes();
            this.rqMantenimiento.cpersona = this.mfiltros.cpersona;
            this.rqMantenimiento.mdatos.VACACIONESPAGADAS = this.registro;
            this.componentedocs.valoridrelacionado = this.registro.pk;
            this.limpiarMensajes();
            super.grabar();
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.consultar();
    }

    fijarLovPersonaSelec(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
        }
    }


    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosMetodo: any = { 'ctipopermisopadre =': 3 };
        const cTipoVacaciones = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, mfiltrosMetodo);
        cTipoVacaciones.cantidad = 5;
        this.addConsultaCatalogos('TIPOVACACIONES', cTipoVacaciones, this.ltipovacaciones, super.llenaListaCatalogo, 'pk_ctipopermiso');

        const cEstadoVacaciones = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, { pk_cdetalle: 'PG', activo: true });
        cEstadoVacaciones.cantidad = 20;
        this.addConsultaCatalogos('ESTADOVACIONES', cEstadoVacaciones, this.lestadovacaciones, super.llenaListaCatalogo, 'pk.cdetalle', null, true);

        this.ejecutarConsultaCatalogos();
    }

    calcularDiasCalendario() {
        if (this.validarHorasSolicitud()) {
            var numeroHoras = Number(this.registro.numhoras)
            if (numeroHoras < 8) {
                this.registro.mdatos.fretorno = this.registro.mdatos.fsalida
            } else {
                var numDias = Math.trunc(numeroHoras / 8)
                this.registro.mdatos.fretorno = this.sumarDias(this.registro.mdatos.fsalida, numDias);
            }
        }
    }

    validarHorasSolicitud(): Boolean {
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
        return true;
    }

    validarDatosSolicitud() {
        if (this.estaVacio(this.registro.ctipopermiso)) {
            this.mostrarMensajeError('SELECCIONE EL TIPO DE VACACIONES');
            return false;
        }

        if (this.estaVacio(this.registro.cestadocdetalle)) {
            this.mostrarMensajeError('SELECCIONE EL ESTADO DE LAS VACACIONES');
            return false;
        }

        if (this.docsportransaccion.lAlfrescoDocuments.length === 0) {
            this.mostrarMensajeError('NO SE HA PRECARGADO UN DOCUMENTO PARA ESTE PROCESO');
            return false;
        }
        return true;
    }

    sumarDias(fecha, dias) {
        let fechaAux = new Date(fecha);
        fechaAux.setDate(fechaAux.getDate() + dias);
        return fechaAux;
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

    private incializarInformacion() {
        this.registro.cpersona = this.mfiltros.cpersona;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.cestadoccatalogo = 9403;
        this.registro.mdatos.nestado = this.obtenerEtiqueta(this.registro.cestadocdetalle, this.lestadovacaciones);
    }

    private obtenerDatosContrato() {
        if (this.mfiltros.cpersona == undefined || this.estaVacio(this.mfiltros.cpersona)) {
            this.mostrarMensajeError('SE REQUIERE IDENTIFICACIÓN DEL FUNCIONARIO PARA LA SOLICITUD DE PERMISO');
            this.mostrarDialogoGenerico = false;
            return;
        }
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento['CODMODULOORIGEN'] = this.mod;
        metadataMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
        metadataMantenimiento['cmodulo'] = this.mod;
        metadataMantenimiento['ctransaccion'] = 100;
        metadataMantenimiento.cempleado = this.mfiltros.cpersona;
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
    moveDateVac(valor) {

        if (this.registro.mdatos.fretorno) {
            if (this.registro.mdatos.fretorno < this.registro.mdatos.fsalida) {
                this.registro.mdatos.fretorno = null;
            }
        }
        this.fechaMinRetornoVac = valor;
    }

    validarDocumento() {
        if (this.docsportransaccion.lAlfrescoDocuments['TDOCTRANSACCION' + 'lalfrescodocstouploadng'] !== null || this.rqMantenimiento['TDOCTRANSACCION' + 'lalfrescodocstouploadng'] !== undefined) {
            this.mostrarMensajeError('NO SE HA PRECARGADO UN DOCUMENTO PARA ESTE PROCESO');
            return;
        }
    }
}
