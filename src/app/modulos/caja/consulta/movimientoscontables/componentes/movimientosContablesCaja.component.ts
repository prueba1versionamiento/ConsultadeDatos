import { LovUsuariosComponent } from './../../../../seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-movimientos-contables-caja',
    templateUrl: 'movimientosContablesCaja.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent],
})
export class MovimientosContablesCajaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public lmovimientos: any = [];
    public mostrarDialogoMovContable = false;
    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajTransaccion', 'MOVIMIENTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultarCatalogos();
        this.mfiltros.fcontable = this.fechaactual;
    }

    ngAfterViewInit() {
    }


    crearNuevo() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mfiltros.pk_cusuario)) {
            super.mostrarMensajeError('USUARIO REQUERIDO');
            return;
        }
        if (this.estaVacio(this.mcampos.cmoneda)) {
            super.mostrarMensajeError('MONEDA REQUERIDA');
            return;
        }
        this.rqConsulta.nuevousuario = this.mfiltros.pk_cusuario;
        this.rqConsulta.fechacontable = super.fechaToInteger(this.mfiltros.fcontable);
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOCAJA';

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.freal', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        this.rqConsulta.grabarlog = '1';
        super.consultar();
    }

    consultaMovimientos(registro: any) {
        this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTABLESVISTA';
        this.rqConsulta.grabarlog = '0'; // el log se graba en la consulta principal.
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTABLESVISTA') {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;
        } else {
            super.postQueryEntityBean(resp);
        }
    }

    cerrarDialogoMovContable() {
        this.mostrarDialogoMovContable = false;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mfiltros.pk_coperacion = resp.OPERACION.coperacionvista;
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.pk_cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            this.lregistros = null;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
        this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);
        this.ejecutarConsultaCatalogos();
    }

    public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
        componentehijo.mcampos.cmoneda = pLista[0].value;
        // componentehijo.consultar();
    }
}
