import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-comprobante-compra-reembolso',
    templateUrl: '_facturasReembolso.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class FacturasReembolsoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresocompra: any;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    mostrarreporteanexo = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TadqFactReembolso', 'TADQFACTREEMBOLSO', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
        for (const detalle of this.ingresocompra.detalle.lregistros) {
            if (detalle.cfacturareembolso == this.registro.pk.cfacturareembolso) {
                this.ingresocompra.detalle.selectRegistro(detalle);
                this.ingresocompra.detalle.eliminar();
            }
        }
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfacturacompra', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubqueryPorSentencia('select tc.nombre from TtrbTipoComprobante tc where tc.pk = (select fr.ctipocomprobante from TadqFactura fr where fr.pk.cfacturacompra=t.pk.cfacturareembolso)', 'ntipocomprobante');
        consulta.addSubquery('TadqFactura', 'numcomprobante', 'numcomprobante', 'i.pk.cfacturacompra = t.pk.cfacturareembolso');
        consulta.addSubquery('TadqFactura', 'totalfact', 'totalfact', 'i.pk.cfacturacompra = t.pk.cfacturareembolso');
        consulta.addSubquery('TadqFactura', 'propina', 'propina', 'i.pk.cfacturacompra = t.pk.cfacturareembolso');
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

        this.selectRegistro(this.registro);
        this.ingresocompra.fijarListaAgencias(this.registro.csucursal);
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

    descargarReporteAnexoReembolsos(): void {
        this.jasper.nombreReporteJasper = '17/anexo_reembolsos.jasper';
        this.jasper.nombreArchivo = 'ANEXO-REEMBOLSOS-LIQ-COMPRA-' + this.ingresocompra.comprobante.registro.pk.cfacturacompra;

        this.jasper.parametros.cfacturacompra = this.ingresocompra.comprobante.registro.pk.cfacturacompra + '|long';
        this.jasper.generaReporteCore();
    }
}
