import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { LovConceptoComponent } from '@cima/modulos/monetario/lov/concepto/componentes/lov.concepto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-servicios',
  templateUrl: 'servicios.html',
  standalone: true,
  imports: [SharedModule, LovConceptoComponent],
})
export class PagoServiciosComponent extends BaseComponent implements OnInit {


  @ViewChild('tabla', { static: false }) tabla: ElementRef;
  @ViewChild('efectivo') inputEfectivo;
  @ViewChild('montolabel') inputMontoLabel;

  @ViewChild(LovConceptoComponent, { static: false })
  private lovConcepto: LovConceptoComponent;

  consultaRubros = true;

  public total = 0;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  actualizar() {
    super.actualizar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
    this.rqConsulta.mdatos.cconcepto = this.mcampos.cconcepto;
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    setTimeout(() => {
      this.tabla['el'].nativeElement.getElementsByTagName('input')[0].focus();
    }, 0);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.total)) {
      this.mostrarMensajeError('INGRESO MONTO A PAGAR');
      return;
    }

    if (this.estaVacio(this.rqMantenimiento.documentofinal)) {
      this.mostrarMensajeError('El Nro. Planilla es requerido.');
      return;
    }

    if (this.estaVacio(this.inputEfectivo.nativeElement.value)) {
      this.mostrarMensajeError('MONTO DE LA TRANSACCIÓN REQUERIDO.');
      return;
    }



    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.monto = this.total;
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    console.log(resp);
    this.handleClear();

  }



  public sumaTotal() {
    this.total = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.monto) && !isNaN(item.monto)) {
          this.total += parseFloat(item.monto);
        }
      }
    }
    this.total = parseFloat(this.total.toFixed(2));
  }

  /**Muestra lov de personas */
  mostrarLovConcepto(): void {
    this.lovConcepto.showDialog();
    this.lovConcepto.mfiltros.cmodulo = 4;
    this.lovConcepto.consultar();
  }

  /**Retorno de lov de personas. */
  fijarLovConceptoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cconcepto = reg.registro.cconcepto;
      this.mcampos.nconcepto = reg.registro.nombre;
      this.mfiltros.cconcepto = reg.registro.cconcepto;
      this.rqMantenimiento.cconcepto = reg.registro.cconcepto;
      this.consultar();
    }
  }

  handleClear() {
    this.rqMantenimiento.documentofinal = ' ';
    this.rqMantenimiento.comentario = ' ';
    this.inputEfectivo.nativeElement.value = ' ';
    this.total = 0;
  }

}
