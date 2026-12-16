import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { FormaPagoComponent } from './_formaPago.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-personas-relacion',
  templateUrl: 'beneficiarios.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, LovOperPlazoComponent, FormaPagoComponent]
})
export class BeneficiariosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


  @ViewChild('personarel', { static: false })
  private lovPersonarel: LovPersonasComponent;

  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild(FormaPagoComponent, { static: true })
  formapago: FormaPagoComponent;


  public lrelacion: SelectItem[] = [{ label: '...', value: null }];
  private beneficiarioaux = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaOperacionPersona', 'TPLASOPERACIONPERSONA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.coperacion = this.mcampos.coperacion;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    super.actualizar();
    this.registrarEtiqueta(this.registro, this.lrelacion, 'crelacion', 'nrelacion');
  }

  eliminar() {
    super.eliminar();
    this.limpiarMensajes();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TplaRelacionPersona', 'nombre', 'nrelacion', 'i.pk = t.crelacion');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersona');
    this.addConsulta(consulta);

    const conFormaPago = this.formapago.crearDtoConsulta();
    this.addConsultaPorAlias(this.formapago.alias, conFormaPago);

    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    this.formapago.mfiltros.pk_coperacion = this.mcampos.coperacion;
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltros.pk_coperacion)) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDO');
      return false;
    }
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA REQUERIDO');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.formapago.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (!this.validarFormaPagoCredito()) {
      this.mostrarMensajeError('LA FORMA DE PAGO TIENE QUE SE SER CREDITO A CUENTA A LA VISTA');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);

    const manfp = this.formapago.getMantenimiento(2);
    super.addMantenimientoPorAlias(this.formapago.alias, manfp);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    this.formapago.postCommit(resp);
  }


  /**Muestra lov de personas */
  mostrarLovPersonaRel(): void {
    this.lovPersonarel.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaRelSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
    }
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.mfiltrosigual.cestatus = 'VIG';
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    // this.limpiarMensajes();
    this.fijarFiltroOperacionVista(reg.registro.mcampos.cpersona, reg.registro.cpersonacesion, reg.registro.coperacion, reg.registro.cmoneda);
  }

  // Valida que no exista mas de un beneficiario antes de guardar
  validarUnBeneficiario(): boolean {
    this.beneficiarioaux = 0;
    // lista esta vacia
    if (this.estaVacio(this.lregistros)) {
      return true;
    }
    // verifica si hay un cotitular o mas de un beneficiario
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item: any = this.lregistros[i];
        if (item.crelacion === 1) {
          this.beneficiarioaux += 1;
          if (this.beneficiarioaux > 1) {
            return true;
          }
        }
        if (item.crelacion === 2) {
          return true;
        }
      }
    }
  }
  // Valida que en forma de pago exista check solo en credito
  validarFormaPagoCredito(): boolean {
    if (this.formapago.lregistros === undefined || this.formapago.lregistros.length === 0) {
      return false;
    }

    for (const i in this.formapago.lregistros) {
      if (this.formapago.lregistros.hasOwnProperty(i)) {
        const item: any = this.formapago
        if (!this.estaVacio(item.efectivo) && item.efectivo) {
          return false;
        }
      }
    }
    return true;
  }

  /**
    * La consulta se ejecuta en lov de operaciones plazo.
    */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }

    if (resp.TPLAOPERACION.length == 0 || resp.OPERACION.length == 0) {
      return;
    }

    this.fijarFiltroOperacionVista(resp.OPERACION[0].cpersona, resp.TPLAOPERACION[0].cpersonacesion, resp.TPLAOPERACION[0].pk, resp.OPERACION[0].cmoneda);
  }

  fijarFiltroOperacionVista(cpersona, cpersonacesion, coperacion, cmoneda) {
    this.mcampos.cpersona = (cpersonacesion !== null && cpersonacesion !== undefined) ? cpersonacesion : cpersona;
    this.mcampos.coperacion = coperacion;
    this.mcampos.cmoneda = cmoneda;
    this.formapago.mcampos.cpersona = this.mcampos.cpersona;
    this.formapago.mfiltros.pk_coperacion = this.mcampos.coperacion;
    this.consultar();
  }
}
