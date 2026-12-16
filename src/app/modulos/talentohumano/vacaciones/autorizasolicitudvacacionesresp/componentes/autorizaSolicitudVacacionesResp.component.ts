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
import { SolicitudPermisoDetalleRespComponent } from './solicitudPermisoDetalleResp.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';


@Component({
    selector: 'app-autoriza-sol-vacaciones',
    templateUrl: 'autorizaSolicitudVacacionesResp.html',
    standalone: true,
    imports: [SharedModule, DocsTransaccionModule, SolicitudPermisoDetalleRespComponent],
})
export class AutorizaSolicitudVacacionesRespComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(SolicitudPermisoDetalleRespComponent, { static: true })
    public permisodetalle: SolicitudPermisoDetalleRespComponent;
    @ViewChild(DocsTransaccionComponent, { static: true })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild('lovpersona', { static: false })
    private lovPersonas: LovPersonasComponent;

    public ltipopermiso: SelectItem[] = [{ label: '...', value: null }];
    public lEstadoPermiso: SelectItem[] = [{ label: '...', value: null }];
    //public lregistrosAuxTotal: any;
    public estadoSolicitud: any;

    public permitirMostrarSolicitud = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'TthuSolVacaciones', 'SOLICITUDVACACIONES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
        this.estadoSolicitud = '-1';
        this.consultarCatalogos();
        this.consultarSolicitudesPendientes();
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = 141;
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
        this.selecionarSolicitud(registro);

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

        var consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);

        if (this.tran == 13) {
            consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', {}, this.mfiltrosesp, {});
        }

        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.cestadoccatalogo and i.pk.cdetalle=t.cestadocdetalle');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=t.cpersona ');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonaresp', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=t.cpersonaresp ');
        consulta.addSubquery('TthuTipoPermiso', 'nombre', 'ntipopermiso', 'i.pk=t.ctipopermiso ');

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.permisodetalle.mcampos.cpersona = this.mfiltrosigual.cpersona;
        this.permisodetalle.fijarFiltrosConsulta();

        if (this.tran == 11) {
            this.mfiltrosesp.cestadocdetalle = "in('APR')";
        }

        if (this.tran == 12) {
            if (this.estadoSolicitud !== '-1') {
                this.mfiltrosesp.cestadocdetalle = `in('${this.estadoSolicitud}')`;
            } else {
                this.mfiltrosesp.cestadocdetalle = "in('ING', 'APG', 'APR', 'APT', 'NGG', 'NGR', 'NGT', 'INGE')";
            }

            this.mfiltrosesp.ctipopermiso = 'in(select tp.pk from TthuTipoPermiso tp where tp.esapruebajefe = true) or t.ctipopermiso is null or t.ctipopermiso not in (9)';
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
        console.log('ListaEstados => ' + this.lEstadoPermiso);
        if (this.permitirMostrarSolicitud) {
            this.permisodetalle.postQuery(resp);
            this.mostrarDialogoGenerico = true;
            this.permitirMostrarSolicitud = false;
        }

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
            //this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
        }
    }

    consultarSolicitudesPendientes() {
        this.mfiltrosigual.cpersonaresp = this.appService.dtoServicios.mradicacion["cp"];
        this.consultar();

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
                this.rqMantenimiento.mdatos.aprueba = true;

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
                this.rqMantenimiento.mdatos.aprueba = false;
                this.actualizar();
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
        const consultaEstadoAutorizacion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, {}, mfiltrosEstadoAutorizacion);
        consultaEstadoAutorizacion.cantidad = 20;
        this.addConsultaCatalogos('ESTADOSOLICITUDPERMISO', consultaEstadoAutorizacion, this.lEstadoPermiso, super.llenaListaCatalogo, 'pk.cdetalle');


        this.ejecutarConsultaCatalogos();
    }


    selecionarSolicitud(registro: any) {
        this.permitirMostrarSolicitud = true;
        this.encerarConsulta();
        this.permisodetalle.mcampos.cpersona = registro.cpersona;
        this.permisodetalle.fijarFiltrosConsulta();
        const conPermiso = this.permisodetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.permisodetalle.alias, conPermiso);
        if (((registro.cestadocdetalle === 'INGE' || registro.cestadocdetalle === 'APT' || registro.cestadocdetalle === 'APR') && registro.ctipopermiso === 9) || (registro.cestadocdetalle === 'PG')) {
            this.componentedocs.valoridrelacionado = registro.pk;
            this.componentedocs.componenteprincipal.docview = false;
            this.componentedocs.componenteprincipal.docdown = true;
            this.componentedocs.cmodulodocs = this.mod;
            this.componentedocs.ctransacciondocs = registro.cestadocdetalle === 'PG' ? 140 : 141;
            this.componentedocs.consultarDocumentos()
            this.componentedocs.mostrarDocsProceso = this.controlDocDescarga(registro);
        } else {
            this.componentedocs.mostrarDocsProceso = true;
        }

        super.consultar();
    }

    filtrarPorEstadosSolicitud(estado: any) {
        this.estadoSolicitud = estado;
        this.consultarSolicitudesPendientes();
    }


    mostrarEditar(reg: any) {
        if (reg.ctipopermiso === 9) {
            return false;
        }
        return reg.cestadocdetalle == 'ING' || (reg.cestadocdetalle === 'INGE' && reg.ctipopermiso === null);
    }
    controlDocDescarga(registro: any): boolean {
        if ((!registro.esnuevo && registro.ctipopermiso === 9 && (registro.cestadocdetalle === 'INGE') || (registro.cestadocdetalle === 'APT'))) {
            return false;
        }
        if (registro.cestadocdetalle === 'PG') {
            return false;
        }
        return true;
    }
}
