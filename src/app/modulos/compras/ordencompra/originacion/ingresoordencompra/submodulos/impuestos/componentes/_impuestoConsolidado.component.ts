import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { IngresoOrdenCompraComponent } from '../../../componentes/ingresoOrdenCompra.component';

@Component({
    selector: 'app-impuesto-consolidado',
    template: ``,
    standalone: false
})
export class ImpuestoConsolidadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoordencompra: IngresoOrdenCompraComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqOrdenImpuestoCons', 'TADQORDENIMPUESTOCONS', false, true)
    }

    ngOnInit(): void {
        this.componentehijo = this;
        super.init();

    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        if (!this.estaVacio(this.ingresoordencompra.orden.registro.pk.cordencompra)) {
            this.registro.pk.cordencompra = this.ingresoordencompra.orden.registro.pk.cordencompra;
            this.registro.pk.ccompania = this.ingresoordencompra.orden.registro.pk.ccompania;
        }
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cordencompra', this.mfiltros, this.mfiltrosesp);
        // consulta.addSubquery('TtrbImpuesto', 'nombre', 'nombre', 'i.pk = t.pk.cimpuesto');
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

    obtenerImpuestosConsolidados(cdetalle) {
        let limpuestos = [];
        for (const item of this.lregistros) {
            if (item.pk.cdetalle === cdetalle) {
                limpuestos.push(item);
            }
        }
        return limpuestos;
    }

    registraImpuestosConsolidado(ltotalimpuestos) {
        for (const item of this.lregistros) {
            this.selectRegistro(item);
            this.eliminar();
        }
        for (const item of ltotalimpuestos) {
            if (!this.estaVacio(item.ctipoimpuesto) && !this.estaVacio(item.cimpuesto)) {
                this.crearNuevo();
                this.registro.pk.cimpuesto = item.cimpuesto;
                this.registro.porcentaje = item.porcentaje;
                this.registro.baseimponible = item.baseimponible;
                this.registro.valor = item.valor;
                this.registro.mdatos.ctipoimpuesto = item.ctipoimpuesto;
                this.registro.mdatos.clegal = item.clegal;
                this.actualizar();
            }
        }
    }
}
