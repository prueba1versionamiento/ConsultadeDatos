import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
    selector: 'app-reasig-masiv-ejecutivo',
    templateUrl: 'reasigMasivEjecutivo.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent],
})
export class ReasigMasivEjecutivoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('asesoractual', { static: false })
    private lovUsuariosActual: LovUsuariosComponent;

    @ViewChild('asesordestino', { static: false })
    private lovUsuariosDestino: LovUsuariosComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REASIGMASIVASESOR', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.rqMantenimiento.cusuarioactual = this.mcampos.cusuarioactual;
        this.rqMantenimiento.cusuariodestino = this.mcampos.cusuariodestino;
        super.grabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    mostrarLovUsuariosActual(): void {
        this.lovUsuariosActual.showDialog();
    }

    fijarLovUsuariosActualSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuarioactual = reg.registro.mdatos.cusuario;
            this.mcampos.npersonaactual = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovUsuariosDestino(): void {
        this.lovUsuariosDestino.showDialog();
    }

    fijarLovUsuariosDestinoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuariodestino = reg.registro.mdatos.cusuario;
            this.mcampos.npersonadestino = reg.registro.mdatos.npersona;
        }
    }

}
