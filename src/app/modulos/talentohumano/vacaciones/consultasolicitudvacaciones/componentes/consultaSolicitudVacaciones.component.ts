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
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';


@Component({
    selector: 'app-consulta-sol-vacaciones',
    templateUrl: 'consultaSolicitudVacaciones.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, DocsTransaccionModule, SolicitudPermisoDetalleComponent],
})
export class ConsultaSolicitudVacacionesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(SolicitudPermisoDetalleComponent, { static: true })
    public permisodetalle: SolicitudPermisoDetalleComponent;

    @ViewChild('lovpersona', { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(DocsTransaccionComponent, { static: false })
    docsportransaccion: DocsTransaccionComponent;

    public ltipopermiso: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'TthuSolVacaciones', 'SOLICITUDVACACIONES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;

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
        this.consultarSolicitud(registro);
        this.permisodetalle.mfiltrosigual.pk_csolicitud = this.registro.pk;
        this.permisodetalle.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.cestadoccatalogo and i.pk.cdetalle=t.cestadocdetalle');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonaresp', 'i.pk.cpersona= t.cpersonaresp and i.pk.ccompania = t.pk.ccompania');
        this.addConsulta(consulta);

        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return true;//super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        //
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

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaTipoPermiso = super.crearConsulta('TthuTipoPermiso', 'Y', 't.nombre', {}, {});
        consultaTipoPermiso.cantidad = 100;
        this.addConsultaCatalogos('TIPOPERMISO', consultaTipoPermiso, this.ltipopermiso, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    consultarSolicitud(registro: any) {
        if (!this.registro.espermiso) {
            this.componentedocs = this.docsportransaccion;
            this.componentedocs.cmodulodocs = this.mod;
            this.componentedocs.ctransacciondocs = 11; //Se envia la transaccion de donde se genera el documento
            this.componentedocs.valoridrelacionado = registro.cpersona + "_" + registro.pk;
            this.componentedocs.consultarDocumentos();
        }
    }
}
