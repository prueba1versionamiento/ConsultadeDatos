import { LovUsuariosComponent } from './../../../seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';


import { LovTransaccionesComponent } from '../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-reverso',
    templateUrl: 'reverso.html',
    standalone: true,
    imports: [SharedModule, LovTransaccionesComponent, LovUsuariosComponent],
})
export class ReversoCajaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public formureversocaja: boolean = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TcajTransaccion', 'MOVIMIENTO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
        if (this.tran === 98 || this.tran === 99) {
            this.formureversocaja = true;
        }
    }


    crearNuevo() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.nuevousuario = this.mcampos.cusuario;
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOCAJA';

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.rqMantenimiento.reverso = 'Y';
        this.rqMantenimiento.mensajereverso = this.registro.pk.mensaje;
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            const lregistrosaux = [...this.lregistros];
            lregistrosaux.splice(this.lregistros.indexOf(this.registroSeleccionado), 1);
            this.lregistros = lregistrosaux;
        }
    }

    /**Muestra lov de transacciones */
    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog(4);
    }

    /**Retorno de lov de transacciones. */
    fijarLovTransaccionesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
            this.mcampos.ntransaccion = reg.registro.nombre;
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
        }
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            setTimeout(() => {
                this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
            }, 100);
            this.consultar();
        }
    }

}
