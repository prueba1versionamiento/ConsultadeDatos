import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SolicitudPermisoDetalleComponent } from './solicitudPermisoDetalle.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { environment } from 'src/environments/environment.prod';

@Component({
    selector: 'app-autoriza-sol-vacaciones',
    templateUrl: 'autorizaSolicitudVacaciones.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule, DocsTransaccionModule, SolicitudPermisoDetalleComponent],
})
export class AutorizaSolicitudVacacionesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(SolicitudPermisoDetalleComponent, { static: true })
    public permisodetalle: SolicitudPermisoDetalleComponent;

    @ViewChild('lovpersona', { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('solicitudvacaciones', { static: false })
    public jasper: JasperComponent;

    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    public ltipopermiso: SelectItem[] = [{ label: '...', value: null }];
    public lTipoSolicitud: SelectItem[] = [{ label: '...', value: null }];
    public lEstadoPermiso: SelectItem[] = [{ label: '...', value: null }];
    public lfuncionarios: SelectItem[] = [{ label: null, value: null }];
    public tipoSolicitud: any;
    public estadoSolicitud: any;
    private desactivarCargoPorVacaciones: boolean = true;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'TthuSolVacaciones', 'SOLICITUDVACACIONES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
        this.tipoSolicitud = -1;
        this.estadoSolicitud = '-1';
        this.lTipoSolicitud.push({ label: 'VACACIONES', value: 0 });
        this.lTipoSolicitud.push({ label: 'PERMISO', value: 1 });
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = 141;
        this.consultarCatalogos();
        this.consultar();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {

    }

    actualizar() {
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
        this.rqMantenimiento.comentario = null;
        this.acumularmensajes = false;
        if (((registro.cestadocdetalle === 'INGE' || registro.cestadocdetalle === 'APT' || registro.cestadocdetalle === 'APR' || registro.cestadocdetalle === 'INGM')
            && registro.ctipopermiso === 9) || (registro.cestadocdetalle === 'PG') || (registro.cestadocdetalle === 'INGCD' && registro.ctipopermiso === 10)) {
            this.componentedocs.valoridrelacionado = registro.pk;
            this.componentedocs.componenteprincipal.docview = false;
            this.componentedocs.componenteprincipal.docdown = true;
            this.componentedocs.cmodulodocs = this.mod;
            //this.componentedocs.ctransacciondocs = registro.cestadocdetalle === 'PG' ? 140 : 141;
            switch (registro.cestadocdetalle) {
                case 'INGCD':
                    this.componentedocs.ctransacciondocs = 146;
                    break;
                case 'INGM':
                    this.componentedocs.ctransacciondocs = 145;
                    break;
                case 'PG':
                    this.componentedocs.ctransacciondocs = 140;
                    break;
                default:
                    this.componentedocs.ctransacciondocs = 141;
                    break;
            }

            this.componentedocs.consultarDocumentos()
            this.componentedocs.mostrarDocsProceso = this.controlDocDescarga(registro);
            this.desactivarCargoPorVacaciones = false;
        } else {
            this.desactivarCargoPorVacaciones = false;
            this.componentedocs.mostrarDocsProceso = true;
            this.componentedocs.valoridrelacionado = null;
            this.componentedocs.rqMantenimiento['TDOCTRANSACCIONregistrorelacionado'] = null;
        }

        setTimeout(() => {
            this.limpiarMensajes();
        }, 100);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.cestadoccatalogo and i.pk.cdetalle=t.cestadocdetalle');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=t.cpersona ');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonaresp', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=t.cpersonaresp ');
        consulta.addSubquery('TthuTipoPermiso', 'nombre', 'ntipopermiso', 'i.pk=t.ctipopermiso ');
        this.addConsulta(consulta);

        const conPermiso = this.permisodetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.permisodetalle.alias, conPermiso);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.permisodetalle.mcampos.cpersona = this.mfiltrosigual.cpersona === undefined ? -1 : this.mfiltrosigual.cpersona;
        this.permisodetalle.fijarFiltrosConsulta();

        if (this.tran == 11) {
            if (this.tipoSolicitud !== -1) {
                this.mfiltrosesp.espermiso = `= ${this.tipoSolicitud === 0 ? false : true} `;
            }

            if (this.estadoSolicitud !== '-1') {
                this.mfiltrosesp.cestadocdetalle = `in('${this.estadoSolicitud}')`;
            } else {
                this.mfiltrosesp.cestadocdetalle = "in('APR')";
            }

        }

        if (this.tran == 12) {
            this.mfiltrosesp.cestadocdetalle = "in('ING')";
            this.mfiltrosesp.ctipopermiso = 'in(select tp.pk from TthuTipoPermiso tp where tp.esapruebajefe = true) or t.ctipopermiso is null';
        }

        if (this.tran == 13) {
            this.mfiltrosesp.cestadocdetalle = "in('ING')";
            this.mfiltrosesp.ctipopermiso = 'in(select tp.pk from TthuTipoPermiso tp where tp.esapruebajefe = false)';
        }
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos() && this.permisodetalle.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.permisodetalle.postQuery(resp);
        this.consultarEmpleados();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod == 'OK') {
            this.mostrarDialogoGenerico = false;
            // this.alertService.mostrarAlerta('TRANSACCIÓN EJECUTADA', true);
            this.enproceso = false;
            this.consultar();
        }
        if (resp.errorcorreo != undefined) {
            this.mostrarMensajeWarn(resp.errorcorreo);
        }
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonaSelec(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.mfiltrosigual.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
        }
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

    public autorizar() {
        this.confirmationService.confirm({
            message: 'Está seguro que desea autorizar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.rqMantenimiento.mdatos.csolicitud = this.registro.pk;
                this.rqMantenimiento.mdatos.escargovacaciones = this.registro.escargovacaciones;
                this.rqMantenimiento.mdatos.aprueba = true;

                this.jasper.nombreArchivo = 'SOLICITUD_DE_VACACIONES';
                this.jasper.nombreReporteJasper = '14/solicitudVacaciones.jasper';
                this.rqMantenimiento.nombreReporteJasper = '14/solicitudVacaciones.jasper';
                this.rqMantenimiento.nombreArchivo = 'SOLICITUD_DE_VACACIONES';
                this.rqMantenimiento.mdatos.cpersonasolicitante = this.registro.cpersona;
                this.rqMantenimiento.mdatos.cpersonaresp = this.registro.cpersonaresp;
                this.rqMantenimiento.csolicitud = this.registro.pk;
                this.jasper.agregarparametrosgenerales();
                this.jasper.agregarParametrosCore();
                this.rqMantenimiento.mdatos['parametros'] = this.jasper.parametros;
                this.grabar();
            }
        });
    }

    public negar() {
        this.confirmationService.confirm({
            message: 'Está seguro que desea negar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.rqMantenimiento.mdatos.csolicitud = this.registro.pk;
                this.rqMantenimiento.mdatos.escargovacaciones = this.registro.escargovacaciones;
                this.rqMantenimiento.mdatos.aprueba = false;
                this.grabar();
            }
        });
    }

    public reversar() {
        this.confirmationService.confirm({
            message: 'Está seguro que desea reversar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.rqMantenimiento.csolicitud = this.registro.pk;
                this.rqMantenimiento.comentario = null;
                this.rqMantenimiento.mdatos.csolicitud = this.registro.pk;
                this.rqMantenimiento.mdatos.escargovacaciones = this.registro.escargovacaciones;
                this.rqMantenimiento.mdatos.aprueba = false;
                this.rqMantenimiento.mdatos.reverso = true;
                this.grabar();
            }
        });
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaTipoPermiso = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, {});
        consultaTipoPermiso.cantidad = 100;
        this.addConsultaCatalogos('TIPOPERMISO', consultaTipoPermiso, this.ltipopermiso, super.llenaListaCatalogo, 'pk');

        const mfiltrosEstadoAutorizacion: any = { 'pk_ccatalogo': 9403, 'activo': true };
        const consultaEstadoAutorizacion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosEstadoAutorizacion);
        consultaEstadoAutorizacion.cantidad = 20;
        this.addConsultaCatalogos('ESTADOSOLICITUDPERMISO', consultaEstadoAutorizacion, this.lEstadoPermiso, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    filtrarPorTipoSolicitud(tipo: any) {
        this.tipoSolicitud = tipo;
        this.consultar();
    }
    filtrarPorEstadosSolicitud(estado: any) {
        this.estadoSolicitud = estado;
        this.consultar();
    }
    mostrarSolicitudVacaciones(registro: any) {
        console.log("Estado" + registro)

        if (registro.pk === undefined || registro.pk === null || registro.pk === "") {
            this.mostrarMensajeError("Código de solicitud vacaciones requerida");
            return false;
        }

        this.jasper.nombreArchivo = 'SOLICITUD_DE_VACACIONES';
        this.jasper.nombreReporteJasper = '14/solicitudVacaciones.jasper';
        this.jasper.parametros.csolicitud = registro.pk;
        this.jasper.generaReporteCore();








    }


    controlCargoVacaciones(registro: any): boolean {
        if (registro.ctipopermiso === 9 || registro.ctipopermiso === 10) {
            if (this.registro.cestadocdetalle === 'INGE' || this.registro.cestadocdetalle === 'INGM' || this.registro.cestadocdetalle === 'INGCD' || this.registro.cestadocdetalle === 'APR') {
                return false;
            }
        } else {
            return !this.editable || registro.cestadocdetalle != 'APR'
        }
        return true;
    }

    controlDocDescarga(registro: any): boolean {
        if ((!registro.esnuevo && ((registro.ctipopermiso === 9 && (registro.cestadocdetalle === 'INGE') || (registro.cestadocdetalle === 'APT') || (registro.cestadocdetalle === 'INGM'))
            || (registro.ctipopermiso === 10 && registro.cestadocdetalle === 'INGCD')))) {
            return false;
        }
        if (registro.cestadocdetalle === 'PG') {
            return false;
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

    cambiarResponsable(): void {
        const rqMantenimiento: any = new Object();
        rqMantenimiento.CODMODULOORIGEN = this.mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        rqMantenimiento.cmodulo = 14;
        rqMantenimiento.ctransaccion = 1029;
        rqMantenimiento.cpersonaresp = this.registro.cpersonaresp;
        rqMantenimiento.csolicitud = this.registro.pk;

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod == 'OK') {
                        this.mostrarDialogoGenerico = false;
                        this.enproceso = false;
                        this.consultar();
                        this.mostrarMensajeSuccess("TRANSACCIÓN REALIZADA CORRECTAMENTE");
                    }
                    if (resp.errorcorreo != undefined) {
                        this.mostrarMensajeWarn(resp.errorcorreo);
                    }
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }
}
