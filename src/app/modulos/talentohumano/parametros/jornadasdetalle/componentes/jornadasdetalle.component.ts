import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-jornadas-detalle',
    templateUrl: 'jornadasdetalle.html',
    standalone: true,
    imports: [SharedModule]
})
export class JornadasDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public ldias: SelectItem[] = [{ label: '...', value: null }];

    public ljornadas: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuJornadaDetalle', 'JORNADADETALLE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.ldias.push({ label: 'Lunes', value: 1 });
        this.ldias.push({ label: 'Martes', value: 2 });
        this.ldias.push({ label: 'Miercoles', value: 3 });
        this.ldias.push({ label: 'Jueves', value: 4 });
        this.ldias.push({ label: 'Viernes', value: 5 });
        this.ldias.push({ label: 'Sabado', value: 6 });
        this.ldias.push({ label: 'Domingo', value: 0 });
        this.registro.pk.cjornada = null;
        this.registro.pk.dia = null;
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
        this.registro.pk.cjornada = registro.pk.cjornada;
        this.registro.pk.dia = registro.pk.dia;
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.dia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TthuJornada', 'nombre', 'njornada', 't.pk.cjornada=i.pk.cjornada');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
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

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaJornada = super.crearConsulta('TthuJornada', 'Y', 't.nombre', {}, {});
        consultaJornada.cantidad = 100;
        this.addConsultaCatalogos('JORNADA', consultaJornada, this.ljornadas, super.llenaListaCatalogo, 'pk.cjornada');

        this.ejecutarConsultaCatalogos();
    }

    ndias(pk_dia: any) {
        if (pk_dia === false) { // solo para cuando viene true o false 1 y 0
            pk_dia = 0;
        }
        if (pk_dia === true) { // solo para cuando viene true o false 1 y 0
            pk_dia = 1;
        }
        const [dia] = this.ldias.filter(o => { return o.value === pk_dia })
        return (dia != undefined) ? dia.label : '';
    }

}
