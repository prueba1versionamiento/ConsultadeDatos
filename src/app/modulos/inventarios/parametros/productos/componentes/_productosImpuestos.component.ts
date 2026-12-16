import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-productos-impuesto',
    templateUrl: '_productosImpuestos.html',
    standalone: true,
    imports: [SharedModule]
})
export class ProductosImpuestosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public limpuestos: any = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TinvOperacionImpuesto', 'PRODUCTOIMPUESTOINV', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.baseimponibleporcentaje = 100;
        this.registro.baseimponibleeditable = false;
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
        if (this.estaVacio(this.mfiltrosesp.coperacion)) {
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TtrbImpuesto', 'nombre', 'nimpuesto', 'i.pk = t.cimpuesto');
        consulta.addSubquery('TtrbImpuesto', 'porcentaje', 'porcentaje', 'i.pk = t.cimpuesto');
        consulta.addSubquery('TtrbImpuesto', 'ctipoimpuesto', 'ctipoimpuesto', 'i.pk = t.cimpuesto');
        consulta.addSubqueryPorSentencia('select ti.nombre from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuesto from TtrbImpuesto imp where imp.pk = t.cimpuesto)', 'ntipoimpuesto');
        consulta.addSubqueryPorSentencia('select ti.esretencion from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuesto from TtrbImpuesto imp where imp.pk = t.cimpuesto)', 'esretencion');

        consulta.cantidad = 500;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        this.llenarEtiquetaImpuestos();
        this.actualizaRegistrosOriginales();
    }

    llenarEtiquetaImpuestos() {
        for (const item of this.lregistros) {

            let etiquetaimpuesto = item.mdatos.nimpuesto;
            if (!this.estaVacio(etiquetaimpuesto) && etiquetaimpuesto.indexOf('%') < 0) {
                etiquetaimpuesto = `${item.mdatos.porcentaje} % - ${item.mdatos.nimpuesto}`;
            }
            item.mdatos.etiquetaimpuesto = etiquetaimpuesto;
        }
    }

    llenarEtiquetaImpuesto(item) {
        let etiquetaimpuesto = item.mdatos.nimpuesto;
        if (!this.estaVacio(etiquetaimpuesto) && etiquetaimpuesto.indexOf('%') < 0) {
            etiquetaimpuesto = `${item.mdatos.porcentaje} % - ${item.mdatos.nimpuesto}`;
        }
        item.mdatos.etiquetaimpuesto = etiquetaimpuesto;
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

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    // Retorna lista de impuestos asociados a un producto.
    obtenerImpuestosPorOperacion(coperacion, cmodulo) {
        let limpuestos = [];
        for (const item of this.lregistros) {
            if (item.coperacion === coperacion && item.cmodulo === cmodulo) {
                limpuestos.push(item);
            }
        }
        return limpuestos;
    }

    cambiaBaseImpEditable() {
        if (this.registro.baseimponibleeditable) {
            this.registro.baseimponibleporcentaje = 0;
        } else {
            this.registro.baseimponibleporcentaje = 100;
        }
    }
}
