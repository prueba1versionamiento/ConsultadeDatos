import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
    selector: 'app-cargo-organizacional',
    templateUrl: 'cargoOrganizacional.html',
    standalone: false
})
export class CargoOrganizacionalComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input() componenteprincipal: BaseComponent = null;

    public mostrarDialogoRegistros: boolean = false;

    public lregistrosPorArea: any[] = [];

    // Cuando es true elimina un registro a la vez y lo graba al core. Cuando es false es para eliminar por area varios
    public eliminaGrabar: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenCargo', 'CARGO', false);
        this.componentehijo = this;
    }

    async ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
        this.mcampos.ccargo = "";
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.carea = this.mcampos.pk_carea;
        this.registro.aprobadoth = false;
    }

    actualizar() {
        super.actualizar();
        this.registro.aprobadoth = false;
        this.grabar();
    }

    eliminar() {
        super.eliminar();
        if (this.eliminaGrabar) {
            this.grabar();
        }
    }

    cancelar() {
        super.cancelar();
    }

    public seleccionaRegistroArea(data: any) {
        this.mcampos.pk_carea = data.reg.pk.carea;
        this.mcampos.narea = data.reg.nombre;
        this.mcampos.ccargo = "";
        this.lregistrosPorArea = data.lregcargo.sort((a, b) => a.orden - b.orden);
        this.mostrarDialogoRegistros = true;
    }

    public selectRegistro(reg: any) {
        super.selectRegistro(reg);
        this.eliminaGrabar = true;
    }

    public seleccionaRegEliminarPorArea(reg: any) {
        reg.forEach(obj => {
            super.selectRegistro(obj);
            this.eliminar()
        })
    }

    async consultar() {
        const conMenu = this.crearDtoConsulta();
        this.addConsultaPorAlias(this.alias, conMenu);

        await super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 5000;
        this.addConsulta(consulta);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.actualizaRegistrosOriginales();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));

        super.grabar();
    }

    public async postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod == 'OK') {
            await this.consultar();
            await this.componenteprincipal.consultar();
            this.mostrarDialogoRegistros = false;
            this.eliminaGrabar = false
            this.lregistrosPorArea = this.lregistros.filter(obj => obj.pk.carea === this.mcampos.pk_carea);
        }
    }


}
