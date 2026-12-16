import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';


@Component({
    selector: 'app-destinofinan-producto',
    templateUrl: '_destinofinanciero.html',
    standalone: true,
    imports: [SharedModule],
})
export class DestinoFinancieroComponent extends BaseComponent implements OnInit, AfterViewInit {

    public ldestinofinanciero: SelectItem[] = [{ label: '...', value: null }];


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarProductoDestinoFinan', 'DESTINOFIN', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();

    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.crearNuevo();
        this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
        this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
        this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
    }

    actualizar() {
        super.actualizar();

        const registroModificado = this.registro;
        if (this.registro.esdefault) {
            for (const item of this.lregistros) {
                if (item.idreg !== registroModificado.idreg) {
                    item.esdefault = false;
                    this.selectRegistro(item);
                    super.actualizar();
                }
            }
        }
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

    // Inicia CONSULTA *********************
    consultar() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public consultarAnterior() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarAnterior();
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        super.consultarSiguiente();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cdetalle', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ndestinofin', 'i.pk.ccatalogo = t.ccatalogo and i.pk.cdetalle = t.pk.cdetalle');
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }


}
