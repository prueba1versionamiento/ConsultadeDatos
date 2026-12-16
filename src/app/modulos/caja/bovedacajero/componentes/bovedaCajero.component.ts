import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { MessageService, SelectItem } from 'primeng/api';

import { LovUsuariosComponent } from '../../../seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { MensajesRechazadosComponent } from '../../util/mensajes/mensajesRechazados.component';
import { Message } from '@cima/libreria/Message';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MensajesRechazadosModule } from '../../util/mensajes/mensajesRechazados.module';


@Component({
    selector: 'app-boveda-cajero',
    templateUrl: 'bovedaCajero.html',
    providers: [MessageService],
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent, MensajesRechazadosModule],
})
export class BovedaCajeroComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
    @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

    @ViewChild(LovUsuariosComponent, { static: true })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild(MensajesRechazadosComponent, { static: false })
    private mensajesRechazados: MensajesRechazadosComponent;

    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    public msgserror: Message[];

    totalN: number;

    cantidad = 0;

    constructor(router: Router, appService: AppService) {// ya estan definidos los alias
        super(router, appService, 'TcajTransferenciaDenomina', 'LTRANSFDENOMINACION', false, true); // true cuendo es pk compuesto
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        if (this.tran !== 124) {
            this.lovUsuarios.rqConsulta.nomostrarusuariosatm = true;
        } else {
            this.lovUsuarios.rqConsulta.mostrarusuariosatm = true;
        }
    }

    ngAfterViewInit() {

    }

    crearNuevo() {// primero crea un registro
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
    }

    actualizar() { // Cuando doy confirmar se ejecuta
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
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'DENOMINA-TRANS-BOVEDA';
        this.rqConsulta.mdatos.cmoneda = this.mfiltros.cmoneda;
        //this.rqConsulta.mdatos.cusuario = this.mfiltros.cusuario;
        super.consultar();
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.total();
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mfiltros.cusuario)) {
            this.mostrarMensajeError('USUARIO REQUERIDO');
            return;
        }
        if (this.totalN === undefined || this.totalN <= 0) {
            this.mostrarMensajeError('MONTO A TRANSFERIR REQUERIDO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;
        this.rqMantenimiento.cusuariodestino = this.mfiltros.cusuario;
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.mensajesRechazados.procesarMensajes(resp);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
        this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);
        this.ejecutarConsultaCatalogos();
    }

    public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);

        componentehijo.mfiltros.cmoneda = pLista[0].value;
        componentehijo.consultar();
    }

    subTotal(reg: any) {
        reg.esnuevo = true;
        let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
        tmpTotal = parseFloat(tmpTotal.toFixed(2));
        reg.total = tmpTotal;
        this.total();
    }

    total() {
        this.totalN = 0;
        for (const registro of this.lregistros) {
            this.totalN += registro.total;
        }
        this.totalN = parseFloat(this.totalN.toFixed(2));
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            setTimeout(() => {
                this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
            }, 100);
        }
    }
}
