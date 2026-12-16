import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { cs } from '@fullcalendar/core/internal-common';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-factura-compra-gastos-diferidos',
    templateUrl: '_facturaCompra.html',
    standalone: true,
    imports: [SharedModule]
})
export class FacturaCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input() ingresocompra: any;

    lformapago: SelectItem[] = [{ label: '...', value: null }];

    lformapagoseleccionadas: number[] = [];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public ltiposustento: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TadqFactura', 'COMPROBANTECOMPRA', true, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
        this.mcampos.camposfecha.fcomprobante = null;
        this.mcampos.camposfecha.fvalidez = null;
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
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
    }

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cfacturacompra', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.ctipocomprobante');
        consulta.addSubquery('TadqEstatus', 'nombre', 'nestado', 'i.pk = t.cestatus');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersonaproveedor');
        consulta.cantidad = 1;

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        this.lformapagoseleccionadas = [];
        this.lregistros.forEach((registro: any) => {
            this.lformapagoseleccionadas.push(registro.formaspago ? Number(registro.formaspago) : null);
        });

        this.fijarListaAgencias(this.registro.csucursal);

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

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    fijarListaAgencias(csucursal: any) {
        if (this.estaVacio(csucursal)) {
            return;
        }
        this.lagencias = [];

        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (
                    reg !== undefined &&
                    reg.value !== null &&
                    reg.pk.csucursal === Number(csucursal)
                ) {
                    this.lagencias.push({
                        label: reg.nombre,
                        value: reg.pk.cagencia,
                    });
                }
            }
        }
        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.mcampos.cagencia = this.lagencias[0].value;
        }
    }
}
