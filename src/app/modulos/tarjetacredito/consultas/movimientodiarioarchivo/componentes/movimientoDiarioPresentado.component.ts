import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-movimiento-diario',
    templateUrl: 'movimientoDiarioPresentado.html',
    standalone: true,
    imports: [SharedModule]
})
export class MovimientoDiarioPresentadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public todos = false;
    fechaActual: Date = new Date();
    dateLimit: Date = new Date();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TipoTransaccionRotativa', 'CUENTACONTABLE', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    agregarLimite() {
        this.dateLimit.setFullYear(this.mcampos.fdesde.getUTCFullYear(),
            this.mcampos.fdesde.getMonth(),
            this.mcampos.fdesde.getDate());
        this.dateLimit.setDate(this.mcampos.fdesde.getDate() + 30);
        if (this.dateLimit >= this.fechaActual) {
            this.dateLimit = this.fechaActual;
            this.dateLimit = new Date();
        }

    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.eajuste = false;
        this.registro.ecobran = false;
        this.registro.esegdes = false;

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

    refactDate() {
        if (this.mcampos.fdesde) {
            this.mcampos.fdesde.setHours(0);
            this.mcampos.fdesde.setMinutes(0);
            this.mcampos.fdesde.setSeconds(0);
        }

        if (this.mcampos.ffin) {
            this.mcampos.ffin.setHours(23);
            this.mcampos.ffin.setMinutes(59);
            this.mcampos.ffin.setSeconds(59);
        }

    }

    consultar() {
        // this.refactDate();
        const isValid: boolean = this.validaFiltrosConsulta();
        if (isValid) {
            this.crearDtoConsulta();
            super.consultar();
        }


    }

    public crearDtoConsulta() {
        this.rqConsulta.consulta = {
            CUENTACONTABLE: {
                'lista': true,
                'nativa': true,
                'query': `SELECT cm.id IDCARGAARCHIVO, cm.nombre_archivo NOMBREARCHIVO , t.* FROM ARCMOVDIARIOPRESENTADO t , CARGAR_MOVIMIENTO cm where cm.id = t.IDCARGAMOVIMIENTO and cm.fecha_creacion BETWEEN CONVERT(datetime, '${this.mcampos.fdesde.toLocaleDateString()}') AND CONVERT(datetime, '${this.mcampos.ffin.toLocaleDateString()}')`
            }
        };
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTACFDBATCH';

    }
    // 
    public fijarFiltrosConsulta() {
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            this.lregistros = resp.CUENTACONTABLE;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

        super.grabar();

    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }



    calcularTotal(nombrearchivo) {
        let total = 0;

        if (this.lregistros) {
            for (let reg of this.lregistros) {
                if (reg.NOMBREARCHIVO === nombrearchivo) {
                    total++;
                }
            }
        }

        return total;
    }


}
