import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { LovOperacionPlazoComponent } from '@cima/modulos/plazo/lov/operacion/componentes/lov.operacionPlazo.component';
import { SharedModule } from '../../../../../../../util/shared/shared.module';

@Component({
    selector: 'app-dpf-vigentes',
    templateUrl: 'dpfvigentes.html',
    standalone: true,
    imports: [SharedModule, LovOperacionPlazoComponent]
})
export class DpfVigentesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperacionPlazoComponent, { static: false })
    private lovOperacionPlazo: LovOperacionPlazoComponent;

    @Input()
    personaDpf: Number;

    public ltipogarantia: SelectItem[] = [{ label: '...', value: null }];

    public ltipobientotal: SelectItem[] = [{ label: '...', value: null }];

    public ltipobien: SelectItem[] = [{ label: '...', value: null }];

    public ltipogarantias: any = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaOperacion', 'TPLAOPERACION', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (this.estaVacio(this.personaDpf)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        super.crearNuevo();
        this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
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

    // Inicia CONSULTA *********************
    consultar() {
        // this.mostrarLovOperacionPlazo();
        // this.crearDtoConsultaVigentes();
        // super.consultar();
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

    public crearDtoConsultaVigentes() {
        this.mfiltros.cpersona = this.personaDpf;
        this.mfiltros.cestatus = 'VIG';
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto');
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'ntipoproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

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

    mostrarLovOperacionPlazo(): void {
        if (this.personaDpf === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        } else {
            this.mcampos.cpersona = this.personaDpf;
            this.lovOperacionPlazo.mfiltros.cpersona = this.mcampos.cpersona;
            this.lovOperacionPlazo.mfiltros.cestatus = 'VIG';
            this.lovOperacionPlazo.consultar();
            this.lovOperacionPlazo.showDialog();
        }
    }


    fijarLovOperacionSelec(reg: any): void {
        this.registro = reg.registro;

        let filtroscons = this.mfiltros;
        filtroscons.cmodulo = this.registro.cmodulo;
        filtroscons.cproducto = this.registro.cproducto;
        filtroscons.ctipoproducto = this.registro.ctipoproducto;
        filtroscons.cpersona = this.personaDpf;
        filtroscons.pk = this.registro.coperacion;
        this.completarfijarLovOperacionSelec(filtroscons);
    }

    private completarfijarLovOperacionSelec(filtroscons: any) {
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', filtroscons, null);
        consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto');
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'ntipoproducto', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');

        this.addConsulta(consulta);
        super.consultar();
    }

    fijarLovOperacionSelecPlanificacion(resp: any): void {
        if (this.estaVacio(resp)) {
            return;
        } else {
            this.registro = resp;

            let filtrosconsPlanificacion = this.mfiltros;
            filtrosconsPlanificacion.cmodulo = this.registro.cmodulo;
            filtrosconsPlanificacion.cproducto = this.registro.cproducto;
            filtrosconsPlanificacion.ctipoproducto = this.registro.ctipoproducto;
            filtrosconsPlanificacion.cpersona = this.registro.cpersona;
            filtrosconsPlanificacion.pk = this.registro.pk;
            this.completarfijarLovOperacionSelec(filtrosconsPlanificacion);
        }
    }

}