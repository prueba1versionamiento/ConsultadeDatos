import { IngresoNotaCreDebComponent } from './../../../componentes/ingresoNotaCreDeb.component';
import { ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
    selector: 'app-nota-detalle',
    template: '',
    standalone: true
})
export class NotaDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoNota: IngresoNotaCreDebComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqFactNotaDetalle', 'TADQFACTNOTADETALLE', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
        this.conusltarCatalogos();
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

    eliminarImpuesto(reg: any) {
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
        consulta.addSubquery('TgenProducto', 'nombre', 'ncategoria', 'i.pk.cmodulo = (select a.cmodulo from TadqFacturaDetalle a where a.pk.cfacturacompra = t.pk.cfacturacompra and a.pk.cdetalle =  t.pk.cdetalle) and i.pk.cproducto = (select b.cproducto from TadqFacturaDetalle b where b.pk.cfacturacompra = t.pk.cfacturacompra and b.pk.cdetalle =  t.pk.cdetalle)');
        consulta.addSubquery('TinvOperacion', 'nombre', 'nproducto', 'i.pk = (select a.coperacion from TadqFacturaDetalle a where a.pk.cfacturacompra = t.pk.cfacturacompra and a.pk.cdetalle =  t.pk.cdetalle)');
        consulta.addSubquery('TadqFacturaDetalle', 'cantidad', 'cantidadmaxima', 'i.pk.cdetalle = t.pk.cdetalle');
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

    conusltarCatalogos(): any {
        this.encerarConsultaCatalogos();



        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {

    }

    obtenerNotaPorDetalle(cnotacredeb) {
        let lnotacredeb = [];
        for (const item of this.lregistros) {
            if (item.pk.cnotacredeb === cnotacredeb) {
                lnotacredeb.push(item);
            }
        }
        return lnotacredeb;
    }
}
