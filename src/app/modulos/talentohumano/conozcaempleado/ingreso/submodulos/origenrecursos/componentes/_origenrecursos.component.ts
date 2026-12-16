import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-origen-recursos',
  templateUrl: '_origenrecursos.html',
  standalone: true,
  imports: [SharedModule],
})
export class OrigenRecursosComponent extends BaseComponent implements OnInit, AfterViewInit {


  @ViewChild(AccionesEditarComponent, { static: false })
  accionesEditar: AccionesEditarComponent;

  @Input()
  gastos: BaseComponent;

  @Input()
  ingresos: BaseComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'ORIGENRECURSOS', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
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

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  consultar() {
    // No existe para el padre
  }

  grabar(): void {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK') { }
  }

  public postQuery(resp: any) {
    this.obtenertotalGastos();
  }


  public obtenertotalGastos() {
    const categorias = [
      'vestimenta',
      'salud',
      'educacion',
      'alimentacion',
      'transporte',
      'arriendo',
      'serviciosbasicos',
      'cuotacredito',
      'tarjetacredito',
      'entretenimiento',
      'otros',
      'pensionesalimenticias',
      'sueldoempleados'
    ];

    let suma = 0;
    for (const reg of categorias) {
      if (this.gastos.registro !== undefined && !isNaN(this.gastos.registro[reg])) {
        suma += parseFloat(this.gastos.registro[reg]);
      }
    }
    this.gastos.registro.totalgastos = suma.toFixed(2);
  }
}
