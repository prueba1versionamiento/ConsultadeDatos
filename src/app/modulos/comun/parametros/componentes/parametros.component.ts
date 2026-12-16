import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-parametros',
    templateUrl: 'parametros.html',
    standalone: true,
    imports: [SharedModule]
})
export class ParametrosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    mostrar = false; // mostrar componente input de observacion
    COD_PARAMETRO_PREMIO: string = 'DIA_MAXIMO_FACTURA_PREMIO' //valor DIA_MAXIMO_FACTURA_PREMIO
    observacionTplazoP: string = '';//campo observacion para TPLAPARAMETRO

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenParametros', 'PARAMETROS', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

    }

    ngAfterViewInit() {
        this.consultar();
    }

    crearNuevo() {
        this.mostrar = false;
        super.crearNuevo();
        this.registro.optlock = 0;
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


    selectRegistro(registro: any) {
        super.selectRegistro(registro);

    }

    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        if (this.mod === 5 && this.tran === 300) {
            this.entityBean = 'TvisParametros';
        }
        if (this.mod === 11 && this.tran === 205) {
            this.entityBean = 'TtesParametros';
        }
        if (this.mod === 13 && this.tran === 1) {
            this.entityBean = 'TacfParametros';
        }
        if (this.mod === 15 && this.tran === 1) {
            this.entityBean = 'TvenParametros';
        }
        if (this.mod === 22 && this.tran === 3) {
            this.entityBean = 'TregParametros';
        }
        if (this.mod === 9 && this.tran === 105) {
            this.entityBean = 'TgarParametros';
        }

        if (this.mod === 6 && this.tran === 4) {
            this.entityBean = 'TplaParametros';
        }

        if (this.mod === 14 && this.tran === 1) {
            this.entityBean = 'TthuParametros';
        }

        if (this.mod === 17 && this.tran === 1) {
            this.entityBean = 'TadqParametros';
        }

        if (this.mod === 18 && this.tran === 1) {
            this.entityBean = 'TtrbParametros';
        }

        if (this.mod === 30 && this.tran === 1) {
            this.entityBean = 'TinvParametros';
        }

        if (this.mod === 37 && this.tran === 1) {
            this.entityBean = 'TtcrParametros';
        }

        if (this.mod === 42 && this.tran === 1) {
            this.entityBean = 'ToblParametros';
        }

        if (this.mod === 39 && this.tran === 1) {
            this.entityBean = 'TticParametros';
        }

        if (this.mod === 7 && this.tran === 80) {
            this.entityBean = 'TcarParametros';
        }

        if (this.mod === 33 && this.tran === 14) {
            this.entityBean = 'TbioParametros';
        }

        if (this.mod === 4 && this.tran === 17) {
            this.entityBean = 'TcajParametros';
        }

        if (this.mod === 10 && this.tran === 30) {
            this.entityBean = 'TconParametros';
        }

        if (this.mod === 36 && this.tran === 6) {
            this.entityBean = 'TdocParametros';
        }

        if (this.mod === 46 && this.tran === 12) {
            this.entityBean = 'TgadParametros';
        }

        if (this.mod === 0 && this.tran === 25) {
            this.entityBean = 'TvenParametros';
        }

        if (this.mod === 0 && this.tran === 26) {
            this.entityBean = 'TcamSmsParametros';
        }

        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    /*metodo pra mostrar componente de ingreso de observacion siempre cuando el pk.codigo sea 
        'DIA_MAXIMO_FACTURA_PREMIO
    */
    mostrarObservacion() {
        this.mostrar = false;
        this.observacionTplazoP = '';
        if (this.registro.pk.codigo === this.COD_PARAMETRO_PREMIO) {
            this.mostrar = true;
        }

    }

    private fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // añade observacion al campo resgistro.observacion
        if (this.mod === 6 && this.tran === 4) {
            this.registro.observacion = this.observacionTplazoP;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();

        //metodo para validar que la observacion no sea vacia     
        if (this.estaVacio(this.observacionTplazoP) && this.registro.pk.codigo === this.COD_PARAMETRO_PREMIO) {
            this.mostrarMensajeError('Para modificar este parametro, es necesario proporcionar una observación detallando la razón del cambio.')
            return;
        }

        console.log(this.registro)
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
