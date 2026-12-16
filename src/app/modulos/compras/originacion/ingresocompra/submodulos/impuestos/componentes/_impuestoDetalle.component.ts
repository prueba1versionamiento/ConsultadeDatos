import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-comprobante-detalle-impuesto',
    templateUrl: '_impuestoDetalle.html',
    standalone: true,
    imports: [SharedModule]
})
export class ImpuestoDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresocompra: any;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqFactDetalleImpuesto', 'TADQFACTDETALLEIMPUESTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();

    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        if (!this.estaVacio(this.ingresocompra.comprobante.registro.pk.cfacturacompra)) {
            this.registro.pk.cfacturacompra = this.ingresocompra.comprobante.registro.pk.cfacturacompra;
            this.registro.pk.ccompania = this.ingresocompra.comprobante.registro.pk.ccompania;
            this.registro.baseimponibleeditable = false;
            this.registro.esimpuestoxml = false;
            this.registro.permiteeditar = false;
            this.registro.permiteeliminar = false;
        }

    }

    actualizar() {
        super.actualizar();
        this.ingresocompra.detalle.calcularTotalFactura();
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfacturacompra', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TtrbImpuesto', 'nombre', 'nombre', 'i.pk = t.pk.cimpuesto');
        consulta.addSubquery('TtrbImpuesto', 'porcentaje', 'porcentaje', 'i.pk = t.pk.cimpuesto');
        consulta.addSubquery('TtrbImpuesto', 'ctipoimpuesto', 'ctipoimpuesto', 'i.pk = t.pk.cimpuesto');
        consulta.addSubquery('TtrbImpuesto', 'valorfijo', 'valorfijo', 'i.pk = t.pk.cimpuesto');
        consulta.addSubquery('TtrbImpuesto', 'clegal', 'clegal', 'i.pk = t.pk.cimpuesto');
        consulta.addSubquery('TtrbImpuesto', 'ordenpresentacion', 'ordenpresentacion', 'i.pk = t.pk.cimpuesto');
        consulta.addSubquery('TtrbImpuesto', 'ctipoimpuestoretiene', 'ctipoimpuestoretiene', 'i.pk = t.pk.cimpuesto');

        consulta.addSubqueryPorSentencia('select ti.nombre from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuesto from TtrbImpuesto imp where imp.pk = t.pk.cimpuesto)', 'ntipoimpuesto');
        consulta.addSubqueryPorSentencia('select ti.esretencion from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuesto from TtrbImpuesto imp where imp.pk = t.pk.cimpuesto)', 'esretencion');
        consulta.addSubqueryPorSentencia('select ti.nombre from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuestoretiene from TtrbImpuesto imp where imp.pk = t.pk.cimpuesto)', 'ntipoimpuestoretiene');
        consulta.cantidad = 1000;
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
    }

    grabar(): void {
        this.actualizar();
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

    obtenerImpuestosPorDetalle(cdetalle) {
        let limpuestos = [];
        for (const item of this.lregistros) {
            if (item.pk.cdetalle === cdetalle) {
                limpuestos.push(item);
            }
        }
        return limpuestos;
    }
}
