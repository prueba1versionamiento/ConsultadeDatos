import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ImpuestoCuentaComponent } from './impuestocuenta.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
    selector: 'app-impuestos',
    templateUrl: 'impuestos.html',
    standalone: true,
    imports: [SharedModule, SelectButtonModule, ImpuestoCuentaComponent]
})
export class ImpuestosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(ImpuestoCuentaComponent, { static: true })
    public impuestocuentas: ImpuestoCuentaComponent;


    public ltipoimpuesto: SelectItem[] = [{ label: '...', value: null }];

    public ltipoimpuestotodos: SelectItem[] = [{ label: '...', value: null }];

    public ltipopago: SelectItem[] = [{ label: '...', value: null }];

    public ltipoimpuestoretencion: SelectItem[] = [{ label: '...', value: null }];

    public lbaseimponble: SelectItem[];

    tipoImpuesto: any;

    public seleccionImpuestoEsRetencion: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbImpuesto', 'TTRBIMPUESTO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.lbaseimponble = [];
        this.lbaseimponble.push({ label: 'Retiene base imponible', value: true });
        this.lbaseimponble.push({ label: 'Retiene valor de impuesto', value: false });
        this.consultarCatalogos();
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (this.estaVacio(this.mfiltros.ctipoimpuesto)) {
            this.mostrarMensajeError('SELECCIONE EL TIPO DE IMPUESTO');
            return;
        }
        super.crearNuevo();
        this.registro.activo = true;
        this.registro.ctipoimpuesto = this.mfiltros.ctipoimpuesto;
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    actualizar() {
        if (this.estaVacio(this.registro.valorfijo) && this.estaVacio(this.registro.porcentaje)) {
            this.mostrarMensajeError('CAMPO VALOR FIJO O PORCENTAJE REQUERIDO');
            return;
        }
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

    public ejecutarCons(event) {
        this.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TtrbTipoPago', 'nombre', 'npago', 'i.pk = t.ctipopago');
        consulta.addSubquery('TtrbTipoImpuesto', 'esretencion', 'esretencion', 'i.pk = t.ctipoimpuesto');

        consulta.cantidad = 25;
        this.addConsulta(consulta);

        const cnTipoImpuesto = super.crearConsulta('TtrbTipoImpuesto', 'N', 't.pk', { pk: this.mfiltros.ctipoimpuesto }, {});
        this.addConsultaPorAlias('OBJTIPOIMPUESTO', cnTipoImpuesto);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        const cimpuestos = [];
        if (this.estaVacio(this.lregistros)) {
            this.impuestocuentas.lregistros = [];
            this.impuestocuentas.actualizaRegistrosOriginales();
            return;
        }
        for (const item of this.lregistros) {
            cimpuestos.push(item.pk)
        }
        const cimpuestosfiltro = cimpuestos.join();
        this.impuestocuentas.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.impuestocuentas.mfiltrosesp.pk_cimpuesto = `in (${cimpuestosfiltro})`;
        this.impuestocuentas.consultar();

        if (!this.estaVacio(resp.OBJTIPOIMPUESTO)) {
            this.tipoImpuesto = resp.OBJTIPOIMPUESTO;
            this.seleccionImpuestoEsRetencion = this.tipoImpuesto.esretencion;
        }
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.impuestocuentas.alias, this.impuestocuentas.getMantenimiento(2));

        super.grabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.impuestocuentas.postCommit(resp, this.getDtoMantenimiento(this.impuestocuentas.alias));
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaImpuesto = super.crearConsulta('TtrbTipoImpuesto', 'Y', 't.pk', null, null);
        consultaImpuesto.cantidad = 40;
        this.addConsultaCatalogos('TIPOIMPUESTO', consultaImpuesto, this.ltipoimpuesto, super.llenaListaCatalogo, 'pk');

        const consultaTipoImpuestoRetencion = super.crearConsulta('TtrbTipoImpuesto', 'Y', 't.pk', { esretencion: false }, null);
        consultaTipoImpuestoRetencion.cantidad = 40;
        this.addConsultaCatalogos('TIPOIMPUESTORETIENE', consultaTipoImpuestoRetencion, this.ltipoimpuestoretencion, super.llenaListaCatalogo, 'pk');

        const consultaTipoPago = super.crearConsulta('TtrbTipoPago', 'Y', 't.pk', null, null);
        consultaTipoPago.cantidad = 40;
        this.addConsultaCatalogos('TIPOPAGO', consultaTipoPago, this.ltipopago, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos() {
        if (this.ltipoimpuesto.length > 1) {
            this.mfiltros.ctipoimpuesto = this.ltipoimpuesto[1].value;
            this.fijarTipoImpuesto();
            this.consultar();
        }
    }

    public cambiarNombreTipoPago(event: any) {
        for (const i in this.ltipopago) {
            if (this.ltipopago.hasOwnProperty(i)) {
                const reg: any = this.ltipopago[i];
                if (reg.value === event.value) {
                    this.registro.mdatos.npago = reg.label;
                }
            }
        }
    }

    fijarTipoImpuesto() {
        for (const i in this.ltipoimpuesto) {
            if (this.ltipoimpuesto.hasOwnProperty(i)) {
                const reg: any = this.ltipoimpuesto[i];
                if (reg.value === this.mfiltros.ctipoimpuesto) {
                    this.mcampos.ntipoimpuesto = reg.label;
                }
            }
        }
        this.consultar();
    }
}
