import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperPlazoComponent } from '../../lov/oper/componentes/lov.operPlazo.component';
import { SelectItem } from 'primeng/api';
import { DividerModule } from 'primeng/divider';
import { SharedModule } from '../../../../util/shared/shared.module';

@Component({
  selector: 'app-precancelacion',
  templateUrl: 'precancelacion.html',
  standalone: true,
  imports: [SharedModule, LovOperPlazoComponent, DividerModule]
})
export class PrecancelacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  public msaldos: any = {};

  public lopcionprecancelacion: SelectItem[] = [{ label: '...', value: null }];

  mensajeCapFreelance: any = '';

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'PRECANCELACION', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    this.rqConsulta.coperacion = this.mcampos.coperacion;
    this.rqConsulta.copcionprecancelacion = this.rqMantenimiento.copcionprecancelacion;
    this.rqConsulta.CODIGOCONSULTA = 'SALDOPRECANCELACIONPLAZO';
    // Consulta datos.
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.msaldos = resp.SALDO[0];
    if (this.msaldos.premio > 0) {
      this.mostrarMensajeInfo("LA OPERACIÓN TIENE PREMIOS");
    }


    if (!this.estaVacio(resp.CAPFREELANCE)) {
      if (resp.CAPFREELANCE) {
        this.bpmMostrarDialogoExito = true;
        this.mensajeCapFreelance = 'Operación Captada con Freelance, reliquidar valores comisionados';
      }
    }
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }


  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  cerrarDialog(): void {
    this.bpmMostrarDialogoExito = false;
  }

  /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.consultar();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const conOpcPrecancela = super.crearConsulta('TplaPrecancelacionTasa', 'Y', 't.pk', { activo: 1 }, null, {});
    conOpcPrecancela.cantidad = 20;
    this.addConsultaCatalogos('OPCPRECANCELA', conOpcPrecancela, this.lopcionprecancelacion, super.llenaListaCatalogo, 'pk');
    this.ejecutarConsultaCatalogos();
  }


  postQueryCatalogos(resp) {
    if (resp.OPCPRECANCELA) {
      const laux = resp.OPCPRECANCELA;
      this.rqMantenimiento.copcionprecancelacion = laux[0].pk;
    }
  }

}
