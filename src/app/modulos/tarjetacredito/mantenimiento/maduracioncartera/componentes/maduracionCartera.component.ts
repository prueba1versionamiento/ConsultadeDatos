import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-maduracion-cartera',
    templateUrl: 'maduracionCartera.html',
    standalone: true,
    imports: [SharedModule]
})
export class MaduracionCarteraComponent extends BaseComponent implements OnInit, AfterViewInit {

    //@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    //public opcionEstado: any[] = [{ name: 'Activo', value: true }, { name: 'Inactivo', value: false }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtcMaduracionCartera', 'TTCMADURACIONCARTERA', false, true);
        this.componentehijo = this;
    }

    selectEstado(e: any) {
        //  this.registro.estado = e.option.value;
    }

    ngOnInit() {
        //super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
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
        //super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.rqConsulta.consulta = {
            TTCMADURACIONCARTERA: {
                'lista': true,
                //    'query': 'Select t from TtcMaduracionCartera t'
                'query': 'select t from TtcMaduracionCartera t where t.estado = 1'
            }
        };
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTACFDBATCH';

    }

    public fijarFiltrosConsulta() {

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            this.lregistros = resp.TTCMADURACIONCARTERA;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        /**this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        let listamantenimineto = [];
        if (this.lmantenimiento.length > 0) {
            this.lmantenimiento.forEach(dtoMantenimiento => {
                let objMantenimiento = {};
                objMantenimiento['bean'] = dtoMantenimiento.mantenimiento.bean;
                objMantenimiento['linsertar'] = dtoMantenimiento.mantenimiento.ins;
                objMantenimiento['lmodificar'] = dtoMantenimiento.mantenimiento.upd;
                objMantenimiento['leliminar'] = dtoMantenimiento.mantenimiento.del;
                if (dtoMantenimiento.mantenimiento.ins.length > 0 || dtoMantenimiento.mantenimiento.upd.length > 0
                    || dtoMantenimiento.mantenimiento.del.length > 0)
                    listamantenimineto.push(objMantenimiento);

            });

            this.lmantenimiento = [];


        }
        if (listamantenimineto.length > 0) {
            this.rqMantenimiento.mantenimiento = listamantenimineto
            super.grabar();
        } else {
            this.mostrarMensajeError("NO EXISTE MANTENIMIENTO A REALIZAR")
        }**/
    }

    public crearDtoMantenimiento() {
        //const mantenimiento = super.getMantenimiento(1);
        //super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        //super.postCommitEntityBean(resp);
    }

    seleccionarTodos() {
        // for (const i in this.lregistros) {
        //     if (this.lregistros.hasOwnProperty(i)) {
        //         this.lregistros[i].recibeplastico = this.todos;
        //     }
        // }
    }

}
