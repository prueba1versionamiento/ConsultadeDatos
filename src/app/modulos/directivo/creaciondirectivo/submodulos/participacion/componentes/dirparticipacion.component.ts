import { OnInit, AfterViewInit, Component, ViewChild } from '@angular/core';

import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Router } from '@angular/router';
import { LovPaisesComponent } from '../../../../../generales/lov/paises/componentes/lov.paises.component';
import { FijoLovPaisI } from '../../../../../generales/lov/paises/interfaces/lovpais.interface';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-directivo-participacion',
    templateUrl: 'dirparticipacion.html',
    standalone: true,
    imports: [SharedModule, LovPaisesComponent]
})
export class ParticipacionDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovPaisesComponent, { static: false })
    lovPaisesComponent: LovPaisesComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthDirectivoParticipacion', 'PARTICIPACION', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {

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
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar(): void {
        this.crearDtoConsulta();
        super.consultar();
    }

    fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean,
            'Y',
            't.pk.cpersona',
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.addSubquery('TgenPais',
            'nombre',
            'npais',
            'i.pk = t.cpais'
        );
        this.addConsulta(consulta);
        return consulta;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    mostrarLovPais() {
        this.lovPaisesComponent.consultar();
        this.lovPaisesComponent.showDialog();
    }

    fijarLovPais(data: FijoLovPaisI) {
        this.registro.cpais = data.registro.pk;
        this.registro.mdatos.npais = data.registro.nombre;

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
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[ACCIONES Y PARTICIPACIONES]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
}