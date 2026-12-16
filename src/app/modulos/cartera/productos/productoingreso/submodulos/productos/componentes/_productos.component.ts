import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovActEconomicaUltimoNivelComponent } from '@cima/modulos/cartera/lov/acteconomicaultimonivel/componentes/lov.actEconomicaUltimoNivel.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-productos',
    templateUrl: '_productos.html',
    standalone: true,
    imports: [SharedModule, LovActEconomicaUltimoNivelComponent],
})
export class ProductosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovActEconomicaUltimoNivelComponent, { static: false })
    public lovActEconomica: LovActEconomicaUltimoNivelComponent;

    public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
    public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];
    public lorigenfondos: SelectItem[] = [{ label: '...', value: null }];
    public ldestinofondos: SelectItem[] = [{ label: '...', value: null }];
    public ltipocredito: SelectItem[] = [{ label: '...', value: null }];
    public lgrupotipocredito: SelectItem[] = [{ label: '...', value: null }];
    public ltabla: SelectItem[] = [{ label: '...', value: null }];
    public lsegmentos: SelectItem[] = [{ label: '...', value: null }];


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarProducto', 'PRODUCTO', true, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.mcampos.camposfecha.fcaducidad = null;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
        this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
        this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
        this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
        this.registro.tasareajustable = false;
        this.registro.cobrovertical = false;
        this.registro.mantieneplazo = false;
        this.registro.precancelacion = true;
        this.registro.tasaporsegmento = false;
    }

    actualizar() {
        if (this.estaVacio(this.registro.cgrupotipocredito) && this.estaVacio(this.registro.ctipocredito)) {
            super.mostrarMensajeError('GRUPO DE CRÉDITO O TIPO DE CRÉDITO REQUERIDO');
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

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctipoproducto', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TcarActEconomica', 'nombre', 'nactividad', 'i.pk = t.cactividad');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    habilitarEdicion() {
        if (!this.validaFiltrosRequeridos()) {
            return;
        }
        return super.habilitarEdicion();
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

    public actualizarTipoCredito(ctipocredito: string) {
        if (!this.estaVacio(ctipocredito)) {
            this.registro.cgrupotipocredito = null;
        }
    }

    public actualizarGrupoTipoCredito(cgrupocredito: number) {
        if (!this.estaVacio(cgrupocredito)) {
            this.registro.ctipocredito = null;
        }
    }

    mostrarLovActEconomica(): void {
        this.lovActEconomica.consultar();
        this.lovActEconomica.showDialog();
    }

    fijarLovActEconomica(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.nactividad = reg.registro.nombre;
            this.registro.cactividad = reg.registro.pk;
        }
    }
}
